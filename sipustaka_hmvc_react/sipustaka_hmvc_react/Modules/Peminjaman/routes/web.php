<?php

use Illuminate\Support\Facades\Route;
use Modules\Peminjaman\Http\Controllers\PeminjamanController;

// Admin dan user sama-sama boleh mencatat peminjaman.
Route::middleware(['auth', 'role:admin,user'])->group(function () {
    // Halaman React (dimuat sekali); seluruh data berikutnya lewat fetch()/AJAX.
    Route::get('peminjaman', [PeminjamanController::class, 'index'])->name('peminjaman.index');

    // Endpoint JSON untuk fetch(). "data" ditulis sebelum "{peminjaman}" agar tidak dianggap id.
    Route::get('peminjaman/data', [PeminjamanController::class, 'data'])->name('peminjaman.data');
    Route::post('peminjaman', [PeminjamanController::class, 'store'])->name('peminjaman.store');
    Route::get('peminjaman/{peminjaman}', [PeminjamanController::class, 'show'])->name('peminjaman.show');
    Route::put('peminjaman/{peminjaman}', [PeminjamanController::class, 'update'])->name('peminjaman.update');
    Route::delete('peminjaman/{peminjaman}', [PeminjamanController::class, 'destroy'])->name('peminjaman.destroy');
});
