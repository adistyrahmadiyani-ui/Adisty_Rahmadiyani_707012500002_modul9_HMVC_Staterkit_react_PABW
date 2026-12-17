<?php

use Illuminate\Support\Facades\Route;
use Modules\Produk\Http\Controllers\ProdukController;

// Pengelolaan produk wajib login dan hanya tersedia untuk admin atau petani.
Route::middleware(['auth', 'role:admin,petani'])->group(function () {
    Route::resource('produk', ProdukController::class);
});
