<?php

namespace Modules\Produk\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Produk\Http\Requests\ProdukRequest;
use Modules\Produk\Models\KategoriProduk;
use Modules\Produk\Models\Produk;

/**
 * CRUD Inertia produk hasil tani + upload foto (gambar) dan sertifikat (PDF).
 * Route dilindungi autentikasi dan role admin/petani; petani hanya mengakses produk miliknya.
 */
class ProdukController extends Controller
{
    /** READ: daftar produk + pencarian + pagination. */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $user = $request->user();

        $produkList = Produk::with('kategori')
            ->when(! $user->isAdmin(), fn (Builder $query) => $query->where('user_id', $user->id))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('nama_produk', 'like', "%{$search}%")
                        ->orWhere('lokasi_petani', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('produk/index', [
            'produkList' => $produkList,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('produk/create', [
            'kategoriList' => KategoriProduk::orderBy('nama_kategori')->get(['id', 'nama_kategori']),
        ]);
    }

    /** CREATE: simpan data + file. */
    public function store(ProdukRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $validated['foto'] = $request->file('foto')->store('produk/foto', 'public');

        if ($request->hasFile('sertifikat')) {
            $validated['sertifikat'] = $request->file('sertifikat')->store('produk/sertifikat', 'public');
        }

        if ($request->user()->isPetani()) {
            $validated['user_id'] = $request->user()->id;
        }

        unset($validated['hapus_sertifikat']);
        Produk::create($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil ditambahkan.']);

        return to_route('produk.index');
    }

    /** READ: detail + tampil foto + tautan sertifikat. */
    public function show(Request $request, Produk $produk): Response
    {
        $this->authorizeManagement($request, $produk);

        return Inertia::render('produk/show', ['produk' => $produk->load('kategori')]);
    }

    public function edit(Request $request, Produk $produk): Response
    {
        $this->authorizeManagement($request, $produk);

        return Inertia::render('produk/edit', [
            'produk' => $produk,
            'kategoriList' => KategoriProduk::orderBy('nama_kategori')->get(['id', 'nama_kategori']),
        ]);
    }

    /** UPDATE: simpan perubahan; file lama dihapus bila diganti. */
    public function update(ProdukRequest $request, Produk $produk): RedirectResponse
    {
        $validated = $request->validated();

        if ($request->hasFile('foto')) {
            $baru = $request->file('foto')->store('produk/foto', 'public');
            $this->hapusFile($produk->foto);
            $validated['foto'] = $baru;
        } else {
            unset($validated['foto']);
        }

        if ($request->hasFile('sertifikat')) {
            $baru = $request->file('sertifikat')->store('produk/sertifikat', 'public');
            $this->hapusFile($produk->sertifikat);
            $validated['sertifikat'] = $baru;
        } elseif ($request->boolean('hapus_sertifikat')) {
            $this->hapusFile($produk->sertifikat);
            $validated['sertifikat'] = null;
        } else {
            unset($validated['sertifikat']);
        }

        unset($validated['hapus_sertifikat']);
        $produk->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil diperbarui.']);

        return to_route('produk.show', $produk);
    }

    /** DELETE: hapus data beserta kedua file-nya. */
    public function destroy(Request $request, Produk $produk): RedirectResponse
    {
        $this->authorizeManagement($request, $produk);

        $this->hapusFile($produk->foto);
        $this->hapusFile($produk->sertifikat);
        $produk->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil dihapus.']);

        return to_route('produk.index');
    }

    private function hapusFile(?string $path): void
    {
        if ($path) {
            Storage::disk('public')->delete($path);
        }
    }

    private function authorizeManagement(Request $request, Produk $produk): void
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin() || ($user->isPetani() && $produk->user_id === $user->id),
            403,
            'Anda tidak memiliki hak akses ke produk ini.',
        );
    }
}
