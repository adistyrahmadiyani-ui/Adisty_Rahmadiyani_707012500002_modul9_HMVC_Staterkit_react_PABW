<?php

namespace Modules\Pesanan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Pesanan\Http\Requests\PesananRequest;
use Modules\Pesanan\Models\Pesanan;
use Modules\Produk\Models\Produk;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * CRUD AJAX: halaman React dimuat sekali, lalu tambah/tampil/ubah/hapus
 * dikerjakan lewat fetch() dan dijawab dalam bentuk JSON (tanpa redirect).
 *
 * Hak akses data:
 *  - admin   : melihat dan mengelola SEMUA pesanan, dapat mengubah status.
 *  - pembeli : hanya pesanannya sendiri, dan hanya selama statusnya "Menunggu".
 */
class PesananController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('pesanan/index', [
            'produkOptions' => Produk::orderBy('nama_produk')->get(['id', 'nama_produk', 'harga', 'stok']),
            'isAdmin' => $request->user()->isAdmin(),
            'defaultNama' => $request->user()->name,
        ]);
    }

    /** Daftar pesanan (JSON). */
    public function data(Request $request): JsonResponse
    {
        $pesanan = Pesanan::with('produk:id,nama_produk')
            ->when(! $request->user()->isAdmin(), fn ($q) => $q->where('user_id', $request->user()->id))
            ->latest('id')
            ->get();

        return response()->json(['data' => $pesanan]);
    }

    /** Satu pesanan (JSON) untuk mengisi form ubah. */
    public function show(Request $request, int $pesanan): JsonResponse
    {
        return response()->json(['data' => $this->temukan($request, $pesanan)]);
    }

    /** Bukti pembayaran hanya dapat dibuka oleh pemilik pesanan atau admin. */
    public function bukti(Request $request, int $pesanan): StreamedResponse
    {
        $pesanan = $this->temukan($request, $pesanan);
        $path = $pesanan->bukti_pembayaran;

        abort_unless($path && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, $pesanan->nama_bukti, [], 'inline');
    }

    public function store(PesananRequest $request): JsonResponse
    {
        $data = $request->safe()->except(['bukti_pembayaran', 'status']);
        $produk = Produk::findOrFail($data['produk_id']);

        $data['user_id'] = $request->user()->id;
        $data['total_harga'] = (int) $produk->harga * (int) $data['jumlah'];
        $data['status'] = $request->user()->isAdmin() ? $request->validated('status') : 'Menunggu';

        $file = $request->file('bukti_pembayaran');
        $data['bukti_pembayaran'] = $file->store('pesanan/bukti-pembayaran', 'local');
        $data['nama_bukti'] = $file->getClientOriginalName();

        $pesanan = Pesanan::create($data);

        return response()->json([
            'message' => 'Pesanan berhasil ditambahkan.',
            'data' => $pesanan->load('produk:id,nama_produk'),
        ], 201);
    }

    /** Berkas lama dihapus dari storage hanya bila diganti berkas baru. */
    public function update(PesananRequest $request, int $pesanan): JsonResponse
    {
        $pesanan = $this->temukan($request, $pesanan);
        $this->pastikanBolehDiubah($request, $pesanan);

        $data = $request->safe()->except(['bukti_pembayaran', 'status']);
        $produk = Produk::findOrFail($data['produk_id']);
        $data['total_harga'] = (int) $produk->harga * (int) $data['jumlah'];

        $buktiLama = null;
        if ($request->user()->isAdmin()) {
            $data['status'] = $request->validated('status');
        }

        if ($request->hasFile('bukti_pembayaran')) {
            $file = $request->file('bukti_pembayaran');
            $data['bukti_pembayaran'] = $file->store('pesanan/bukti-pembayaran', 'local');
            $data['nama_bukti'] = $file->getClientOriginalName();
            $buktiLama = $pesanan->bukti_pembayaran;
        }

        $pesanan->update($data);

        if ($buktiLama) {
            Storage::disk('local')->delete($buktiLama);
        }

        return response()->json([
            'message' => 'Pesanan berhasil diperbarui.',
            'data' => $pesanan->fresh('produk:id,nama_produk'),
        ]);
    }

    /** Bukti pembayaran ikut terhapus dari storage. */
    public function destroy(Request $request, int $pesanan): JsonResponse
    {
        $pesanan = $this->temukan($request, $pesanan);
        $this->pastikanBolehDiubah($request, $pesanan);

        $bukti = $pesanan->bukti_pembayaran;
        $pesanan->delete();

        if ($bukti) {
            Storage::disk('local')->delete($bukti);
        }

        return response()->json(['message' => 'Pesanan berhasil dihapus.']);
    }

    /** Admin menemukan semua pesanan; pembeli hanya miliknya (milik orang lain -> 404). */
    private function temukan(Request $request, int $id): Pesanan
    {
        return Pesanan::with('produk:id,nama_produk')
            ->when(! $request->user()->isAdmin(), fn ($q) => $q->where('user_id', $request->user()->id))
            ->findOrFail($id);
    }

    /** Pembeli tidak boleh mengubah/menghapus pesanan yang sudah diproses admin. */
    private function pastikanBolehDiubah(Request $request, Pesanan $pesanan): void
    {
        abort_if(
            ! $request->user()->isAdmin() && $pesanan->status !== 'Menunggu',
            403,
            'Pesanan yang sudah diproses tidak dapat diubah atau dihapus.',
        );
    }
}
