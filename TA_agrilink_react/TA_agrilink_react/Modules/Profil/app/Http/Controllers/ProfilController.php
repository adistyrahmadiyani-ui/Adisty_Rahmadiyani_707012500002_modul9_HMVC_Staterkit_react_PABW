<?php

namespace Modules\Profil\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfilController extends Controller
{
    /** Menampilkan profil pengguna yang sedang login (via $request->user()). */
    public function show(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('profil/index', [
            'profil' => [
                'name' => $user->name,
                'email' => $user->email,
                'role_label' => UserRole::from($user->role)->label(),
                'bergabung' => $user->created_at
                    ?->timezone('Asia/Jakarta')
                    ->locale('id')
                    ->translatedFormat('l, d F Y, H:i').' WIB',
            ],
        ]);
    }
}
