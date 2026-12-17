<?php

use Illuminate\Support\Facades\Route;
use Modules\Buku\Http\Controllers\BukuController;

// Admin dan user: melihat daftar buku (pencarian + pagination)
Route::middleware(['auth', 'role:admin,user'])->group(function () {
    Route::get('buku', [BukuController::class, 'index'])->name('buku.index');
});

// Khusus admin: tambah, ubah, hapus buku
Route::middleware(['auth', 'role:admin'])
    ->prefix('buku')
    ->name('buku.')
    ->group(function () {
        Route::get('create', [BukuController::class, 'create'])->name('create');
        Route::post('/', [BukuController::class, 'store'])->name('store');
        Route::get('{buku}/edit', [BukuController::class, 'edit'])->name('edit');
        Route::put('{buku}', [BukuController::class, 'update'])->name('update');
        Route::delete('{buku}', [BukuController::class, 'destroy'])->name('destroy');
    });
