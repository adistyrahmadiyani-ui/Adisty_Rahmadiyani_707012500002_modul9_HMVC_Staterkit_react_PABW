<?php

namespace Modules\Agrilink\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Produk\Models\Produk;

class AgrilinkController extends Controller
{
    /** Katalog publik + pencarian + pagination (pengelolaan produk ada di Modules\Produk). */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $produkList = Produk::with('kategori')
            ->whereNotNull('foto')
            ->where('foto', '<>', '')
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('nama_produk', 'like', "%{$search}%")
                        ->orWhere('lokasi_petani', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('agrilink/index', [
            'produkList' => $produkList,
            'filters' => ['search' => $search],
        ]);
    }

    /** Daftar petani (lokasi) beserta jumlah produknya. */
    public function petani(): Response
    {
        $petaniList = Produk::query()
            ->selectRaw('lokasi_petani, count(*) as jumlah_produk')
            ->groupBy('lokasi_petani')
            ->orderBy('lokasi_petani')
            ->get();

        return Inertia::render('agrilink/petani', ['petaniList' => $petaniList]);
    }
}
