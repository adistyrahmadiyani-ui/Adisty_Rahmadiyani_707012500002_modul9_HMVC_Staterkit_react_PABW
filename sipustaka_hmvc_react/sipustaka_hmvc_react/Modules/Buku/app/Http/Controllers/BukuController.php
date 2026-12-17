<?php

namespace Modules\Buku\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Buku\Http\Requests\BukuRequest;
use Modules\Buku\Models\Buku;

/**
 * CRUD Inertia: setiap aksi berpindah halaman (redirect) dan
 * form di sisi React memakai useForm().
 */
class BukuController extends Controller
{
    /** Daftar buku + pencarian + pagination (admin dan user). */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $bukus = Buku::query()
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('judul', 'like', "%{$search}%")
                        ->orWhere('penulis', 'like', "%{$search}%")
                        ->orWhere('penerbit', 'like', "%{$search}%");
                });
            })
            ->orderBy('judul')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('buku/index', [
            'bukus' => $bukus,
            'filters' => ['search' => $search],
            'canManage' => $request->user()->isAdmin(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('buku/create');
    }

    public function store(BukuRequest $request): RedirectResponse
    {
        Buku::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Buku berhasil ditambahkan.']);

        return to_route('buku.index');
    }

    public function edit(Buku $buku): Response
    {
        return Inertia::render('buku/edit', ['buku' => $buku]);
    }

    public function update(BukuRequest $request, Buku $buku): RedirectResponse
    {
        $buku->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Buku berhasil diperbarui.']);

        return to_route('buku.index');
    }

    public function destroy(Buku $buku): RedirectResponse
    {
        $buku->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Buku berhasil dihapus.']);

        return to_route('buku.index');
    }
}
