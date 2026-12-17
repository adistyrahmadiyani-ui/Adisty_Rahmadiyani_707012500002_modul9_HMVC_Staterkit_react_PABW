<?php

use Illuminate\Support\Facades\Route;
use Modules\Agrilink\Http\Controllers\AgrilinkController;

// Katalog publik (boleh dibuka tanpa login; hanya menampilkan data)
Route::get('agrilink', [AgrilinkController::class, 'index'])->name('agrilink.index');

// Daftar petani (wajib login)
Route::middleware(['auth', 'role:admin,pembeli'])->group(function () {
    Route::get('agrilink/petani', [AgrilinkController::class, 'petani'])->name('agrilink.petani');
});
