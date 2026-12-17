<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            // Menu sidebar disusun di server sesuai role, lalu dikirim lewat shared props.
            'menus' => fn () => $this->menusFor($request->user()),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * Menu sidebar sesuai role. Kolom "icon" adalah nama ikon lucide
     * yang dipetakan di resources/js/components/app-sidebar.tsx.
     *
     * @return array<int, array{title: string, href: string, icon: string}>
     */
    private function menusFor(?User $user): array
    {
        if ($user === null) {
            return [];
        }

        $menus = [
            ['title' => 'Dashboard', 'href' => '/dashboard', 'icon' => 'layout-grid'],
            ['title' => $user->isAdmin() ? 'Kelola Buku' : 'Daftar Buku', 'href' => '/buku', 'icon' => 'book-open'],
            ['title' => 'Peminjaman', 'href' => '/peminjaman', 'icon' => 'clipboard-list'],
        ];

        if ($user->isAdmin()) {
            $menus[] = ['title' => 'Kelola User', 'href' => '/admin/users', 'icon' => 'users'];
        }

        return $menus;
    }
}
