<?php

namespace Modules\Peminjaman\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Buku\Models\Buku;
use Modules\Peminjaman\Http\Requests\PeminjamanRequest;
use Modules\Peminjaman\Models\Peminjaman;

/**
 * CRUD AJAX: halaman React dimuat sekali, lalu tambah/tampil/ubah/hapus
 * dikerjakan lewat fetch() dan dijawab dalam bentuk JSON (tanpa redirect).
 */
class PeminjamanController extends Controller
{
    /** Halaman React (kerangka saja; data diambil browser lewat fetch). */
    public function index(Request $request): Response
    {
        $isAdmin = $request->user()->isAdmin();

        return Inertia::render('peminjaman/index', [
            'books' => Buku::query()->orderBy('judul')->get(['id', 'judul', 'penulis', 'stok']),
            'users' => $isAdmin
                ? User::query()->where('role', 'user')->orderBy('name')->get(['id', 'name', 'email'])
                : [],
        ]);
    }

    /** Daftar peminjaman (JSON). */
    public function data(Request $request): JsonResponse
    {
        $peminjamans = Peminjaman::query()
            ->when(
                ! $request->user()->isAdmin(),
                fn ($query) => $query->where('user_id', $request->user()->id),
            )
            ->latest('id')
            ->get();

        return response()->json(['data' => $peminjamans]);
    }

    /** Satu peminjaman (JSON) untuk mengisi form ubah. */
    public function show(Request $request, Peminjaman $peminjaman): JsonResponse
    {
        $this->ensureCanAccess($request, $peminjaman);

        return response()->json(['data' => $peminjaman]);
    }

    public function store(PeminjamanRequest $request): JsonResponse
    {
        $data = $request->safe()->except('bukti');
        $userId = $request->user()->isAdmin()
            ? (int) $data['user_id']
            : $request->user()->id;
        $file = $request->file('bukti');

        $peminjaman = DB::transaction(function () use ($data, $file, $userId) {
            $buku = Buku::query()->whereKey($data['buku_id'])->lockForUpdate()->firstOrFail();

            if ($buku->stok < 1) {
                throw ValidationException::withMessages([
                    'buku_id' => 'Stok buku ini sedang habis.',
                ]);
            }

            $buku->decrement('stok');
            $user = User::query()->findOrFail($userId);

            return Peminjaman::create([
                'user_id' => $user->id,
                'buku_id' => $buku->id,
                'nama_peminjam' => $user->name,
                'judul_buku' => $buku->judul,
                'tanggal_pinjam' => $data['tanggal_pinjam'],
                'tanggal_kembali' => $data['tanggal_kembali'],
                'status' => 'Dipinjam',
                'bukti' => $file->store('bukti_peminjaman', 'public'),
                'nama_bukti' => $file->getClientOriginalName(),
            ]);
        });

        return response()->json([
            'message' => 'Data peminjaman berhasil ditambahkan.',
            'data' => $peminjaman,
        ], 201);
    }

    /** Berkas lama dihapus dari storage hanya bila diganti berkas baru. */
    public function update(PeminjamanRequest $request, Peminjaman $peminjaman): JsonResponse
    {
        $this->ensureCanAccess($request, $peminjaman);

        $data = $request->safe()->except('bukti');
        $file = $request->file('bukti');
        $userId = $request->user()->isAdmin()
            ? (int) $data['user_id']
            : (int) $peminjaman->user_id;
        $previousFile = $peminjaman->bukti;

        $updated = DB::transaction(function () use ($data, $file, $peminjaman, $request, $userId) {
            $current = Peminjaman::query()
                ->whereKey($peminjaman->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $newStatus = $request->user()->isAdmin()
                ? $data['status']
                : $current->status;
            $newBookId = (int) $data['buku_id'];
            $bookIds = array_values(array_unique(array_filter([
                $current->buku_id,
                $newBookId,
            ])));
            $books = Buku::query()
                ->whereIn('id', $bookIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $newBook = $books->get($newBookId);

            if (! $newBook) {
                throw ValidationException::withMessages([
                    'buku_id' => 'Buku yang dipilih tidak ditemukan.',
                ]);
            }

            $wasActive = $current->status === 'Dipinjam' && $current->buku_id !== null;
            $willBeActive = $newStatus === 'Dipinjam';
            $bookChanged = (int) $current->buku_id !== $newBookId;

            if ($wasActive && ($bookChanged || ! $willBeActive)) {
                $books->get($current->buku_id)?->increment('stok');
            }

            if ($willBeActive && (! $wasActive || $bookChanged)) {
                if ($newBook->stok < 1) {
                    throw ValidationException::withMessages([
                        'buku_id' => 'Stok buku ini sedang habis.',
                    ]);
                }

                $newBook->decrement('stok');
            }

            $user = User::query()->findOrFail($userId);
            $attributes = [
                'user_id' => $user->id,
                'buku_id' => $newBook->id,
                'nama_peminjam' => $user->name,
                'judul_buku' => $newBook->judul,
                'tanggal_pinjam' => $data['tanggal_pinjam'],
                'tanggal_kembali' => $data['tanggal_kembali'],
                'status' => $newStatus,
            ];

            if ($file) {
                $attributes['bukti'] = $file->store('bukti_peminjaman', 'public');
                $attributes['nama_bukti'] = $file->getClientOriginalName();
            }

            $current->update($attributes);

            return $current->fresh();
        });

        if ($file && $previousFile) {
            Storage::disk('public')->delete($previousFile);
        }

        return response()->json([
            'message' => 'Data peminjaman berhasil diperbarui.',
            'data' => $updated,
        ]);
    }

    /** Berkas bukti ikut terhapus dari storage. */
    public function destroy(Request $request, Peminjaman $peminjaman): JsonResponse
    {
        $this->ensureCanAccess($request, $peminjaman);

        $file = $peminjaman->bukti;

        DB::transaction(function () use ($peminjaman) {
            $current = Peminjaman::query()
                ->whereKey($peminjaman->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($current->status === 'Dipinjam' && $current->buku_id !== null) {
                Buku::query()
                    ->whereKey($current->buku_id)
                    ->lockForUpdate()
                    ->first()
                    ?->increment('stok');
            }

            $current->delete();
        });

        if ($file) {
            Storage::disk('public')->delete($file);
        }

        return response()->json(['message' => 'Data peminjaman berhasil dihapus.']);
    }

    private function ensureCanAccess(Request $request, Peminjaman $peminjaman): void
    {
        abort_unless(
            $request->user()->isAdmin() || $peminjaman->user_id === $request->user()->id,
            404,
        );
    }
}
