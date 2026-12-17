<?php

use Illuminate\Support\Facades\Route;

// Beranda -> katalog publik (Modules/Agrilink)
Route::redirect('/', '/agrilink')->name('home');

// Dashboard: wajib login. Halaman pengelolaan data ada di Modules/*.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
