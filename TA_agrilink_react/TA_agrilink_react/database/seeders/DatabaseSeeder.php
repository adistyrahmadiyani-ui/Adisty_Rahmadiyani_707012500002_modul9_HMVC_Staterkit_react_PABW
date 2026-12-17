<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Produk\Database\Seeders\ProdukDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Akun uji:
     *   admin   : admin@agrilink.id    / AdminAgrilink#2026
     *   pembeli : pembeli@agrilink.id  / password
     *   pembeli : sari@agrilink.id     / password
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@agrilink.id'],
            [
                'name' => 'Admin Agrilink ID',
                'password' => 'AdminAgrilink#2026',
                'role' => 'admin',
                'email_verified_at' => now(),
            ],
        );

        foreach ([
            ['pembeli@agrilink.id', 'Budi Pembeli'],
            ['sari@agrilink.id', 'Sari Rahayu'],
        ] as [$email, $name]) {
            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => 'password',
                    'role' => 'pembeli',
                    'email_verified_at' => now(),
                ],
            );
        }

        $this->call([
            ProdukDatabaseSeeder::class,
        ]);
    }
}
