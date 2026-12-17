<?php

namespace Modules\Produk\Database\Seeders;

use Faker\Factory as Faker;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Modules\Produk\Models\KategoriProduk;
use Modules\Produk\Models\Produk;

class AgrilinkSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');

        $kategoriList = [
            ['nama_kategori' => 'Beras & Biji-bijian', 'deskripsi' => 'Hasil panen padi dan biji-bijian berkualitas tinggi.', 'warna' => '#8d6e63'],
            ['nama_kategori' => 'Sayuran Segar', 'deskripsi' => 'Sayuran hijau dan umbi-umbian segar langsung dari kebun.', 'warna' => '#2e7d32'],
            ['nama_kategori' => 'Buah-buahan', 'deskripsi' => 'Buah lokal segar khas daerah Indramayu dan sekitarnya.', 'warna' => '#ef6c00'],
            ['nama_kategori' => 'Rempah & Bumbu', 'deskripsi' => 'Bumbu dapur dan rempah-rempah alami.', 'warna' => '#c62828'],
        ];

        $kategori = [];
        foreach ($kategoriList as $item) {
            $kategori[] = [
                'model' => KategoriProduk::updateOrCreate(
                    ['nama_kategori' => $item['nama_kategori']],
                    ['deskripsi' => $item['deskripsi']],
                ),
                'warna' => $item['warna'],
            ];
        }

        $sampleProduk = [
            'Beras Pandan Wangi 5kg', 'Beras Merah Organik', 'Mangga Gedong Gincu Indramayu',
            'Bawang Merah Lokal', 'Cabai Merah Keriting', 'Tomat Segar 1kg',
            'Bawang Putih Honan', 'Jagung Manis Segar', 'Kacang Tanah Kupas',
            'Ubi Jalar Cilembu', 'Kunyit Segar', 'Jahe Gajah 500g',
        ];

        $kecamatan = [
            'Jatibarang', 'Kertasemaya', 'Sliyeg', 'Karangampel',
            'Indramayu', 'Kandanghaur', 'Losarang', 'Widasari',
        ];

        foreach ($sampleProduk as $nama) {
            if (Produk::where('nama_produk', $nama)->exists()) {
                continue; // aman dijalankan berulang kali
            }

            $pilih = $faker->randomElement($kategori);

            // Foto contoh berupa gambar SVG sederhana (bukan hasil upload pengguna).
            $foto = 'produk/foto/contoh-'.uniqid().'.svg';
            Storage::disk('public')->put($foto, $this->svg($nama, $pilih['warna']));

            Produk::create([
                'kategori_id' => $pilih['model']->id,
                'nama_produk' => $nama,
                'harga' => $faker->numberBetween(10000, 120000),
                'stok' => $faker->numberBetween(10, 200),
                'deskripsi' => $faker->paragraph(2),
                'lokasi_petani' => 'Kec. '.$faker->randomElement($kecamatan).', Indramayu',
                'foto' => $foto,
            ]);
        }
    }

    private function svg(string $teks, string $warna): string
    {
        $teks = e($teks);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
<rect width="640" height="400" fill="{$warna}"/>
<text x="320" y="210" font-family="Arial, sans-serif" font-size="34" font-weight="bold" fill="#ffffff" text-anchor="middle">{$teks}</text>
</svg>
SVG;
    }
}
