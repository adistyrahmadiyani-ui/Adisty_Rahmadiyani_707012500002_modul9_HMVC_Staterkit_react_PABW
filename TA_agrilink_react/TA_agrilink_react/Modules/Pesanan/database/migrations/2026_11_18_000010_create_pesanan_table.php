<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pesanan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('nama_pembeli');
            $table->foreignId('produk_id')->constrained('produk')->cascadeOnDelete();
            $table->unsignedInteger('jumlah');
            $table->unsignedBigInteger('total_harga');
            $table->text('alamat_pengiriman');
            $table->date('tanggal_pesan');
            $table->string('status', 20)->default('Menunggu');
            $table->string('bukti_pembayaran')->nullable(); // path berkas privat pada local disk
            $table->string('nama_bukti')->nullable();       // nama asli berkas yang diunggah
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pesanan');
    }
};
