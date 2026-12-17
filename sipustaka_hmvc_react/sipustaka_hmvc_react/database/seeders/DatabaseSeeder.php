<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Buku\Database\Seeders\BukuDatabaseSeeder;
use Modules\Peminjaman\Database\Seeders\PeminjamanDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Akun uji (password keduanya: "password").
     *   admin : admin@sipustaka.test
     *   user  : user@sipustaka.test
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@sipustaka.test'],
            [
                'name' => 'Petugas Perpustakaan',
                'password' => 'password',
                'role' => 'admin',
                'email_verified_at' => now(),
            ],
        );

        User::updateOrCreate(
            ['email' => 'user@sipustaka.test'],
            [
                'name' => 'Anggota Perpustakaan',
                'password' => 'password',
                'role' => 'user',
                'email_verified_at' => now(),
            ],
        );

        $this->call([
            BukuDatabaseSeeder::class,
            PeminjamanDatabaseSeeder::class,
        ]);
    }
}
