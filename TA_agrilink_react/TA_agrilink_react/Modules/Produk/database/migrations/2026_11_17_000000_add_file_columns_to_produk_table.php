<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('produk', function (Blueprint $table) {
            // Path relatif pada disk "public", mis. produk/foto/abc123.jpg
            $table->string('foto')->nullable()->after('lokasi_petani');
            $table->string('sertifikat')->nullable()->after('foto'); // PDF opsional
        });
    }

    public function down(): void
    {
        Schema::table('produk', function (Blueprint $table) {
            $table->dropColumn(['foto', 'sertifikat']);
        });
    }
};
