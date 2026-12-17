<?php

namespace Modules\Buku\Database\Seeders;

use Illuminate\Database\Seeder;

class BukuDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            BukuSeeder::class,
        ]);
    }
}
