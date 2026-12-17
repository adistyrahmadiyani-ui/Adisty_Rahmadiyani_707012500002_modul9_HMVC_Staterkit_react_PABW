<?php

use Illuminate\Support\Facades\Route;
use Modules\Profil\Http\Controllers\ProfilController;

Route::middleware(['auth', 'role:admin,pembeli'])->group(function () {
    Route::get('profil', [ProfilController::class, 'show'])->name('profil');
});
