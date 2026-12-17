<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Pemakaian pada route:
     *   ->middleware('role:admin')        hanya admin
     *   ->middleware('role:admin,user')   admin atau user
     *
     * Pengguna yang belum login diarahkan ke halaman login oleh middleware
     * `auth`; pengguna yang rolenya tidak cocok menerima error 403.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user === null || ! $user->hasRole(...$roles)) {
            abort(403, 'Anda tidak memiliki hak akses ke halaman ini.');
        }

        return $next($request);
    }
}
