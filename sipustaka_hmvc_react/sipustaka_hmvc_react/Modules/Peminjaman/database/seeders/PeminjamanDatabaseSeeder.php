<?php

namespace Modules\Peminjaman\Database\Seeders;

use Illuminate\Database\Seeder;

class PeminjamanDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Data awal sengaja kosong: peminjaman dicatat lewat aplikasi agar berkas
        // bukti benar-benar tersimpan di storage/app/public/bukti_peminjaman.
    }
}
