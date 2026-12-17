<?php

namespace Modules\Produk\Database\Seeders;

use Illuminate\Database\Seeder;

class ProdukDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            AgrilinkSeeder::class,
        ]);
    }
}
