<?php

use Illuminate\Support\Facades\Route;
use Modules\Pesanan\Http\Controllers\PesananController;

// Admin dan pembeli sama-sama dapat mengakses; pembeli hanya melihat pesanannya sendiri.
Route::middleware(['auth', 'role:admin,pembeli'])->group(function () {
    // Halaman React (dimuat sekali); seluruh data berikutnya lewat fetch()/AJAX.
    Route::get('pesanan', [PesananController::class, 'index'])->name('pesanan.index');

    // Endpoint JSON untuk fetch(). "data" ditulis sebelum "{pesanan}" agar tidak dianggap id.
    Route::get('pesanan/data', [PesananController::class, 'data'])->name('pesanan.data');
    Route::post('pesanan', [PesananController::class, 'store'])->name('pesanan.store');
    Route::get('pesanan/{pesanan}/bukti', [PesananController::class, 'bukti'])->whereNumber('pesanan')->name('pesanan.bukti');
    Route::get('pesanan/{pesanan}', [PesananController::class, 'show'])->whereNumber('pesanan')->name('pesanan.show');
    Route::put('pesanan/{pesanan}', [PesananController::class, 'update'])->whereNumber('pesanan')->name('pesanan.update');
    Route::delete('pesanan/{pesanan}', [PesananController::class, 'destroy'])->whereNumber('pesanan')->name('pesanan.destroy');
});
