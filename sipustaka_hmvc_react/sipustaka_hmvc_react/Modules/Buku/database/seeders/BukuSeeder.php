<?php

namespace Modules\Buku\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Buku\Models\Buku;

class BukuSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['Pemrograman Web dengan Laravel', 'Budi Raharjo', 'Informatika', 2023, 8],
            ['Dasar-Dasar React', 'Siti Nurhaliza', 'Andi Offset', 2024, 6],
            ['Basis Data Relasional', 'Rinaldi Munir', 'Informatika', 2019, 10],
            ['Algoritma dan Struktur Data', 'Thomas Cormen', 'Erlangga', 2018, 4],
            ['Rekayasa Perangkat Lunak', 'Rosa A. S.', 'Informatika', 2021, 7],
            ['Jaringan Komputer', 'Andrew Tanenbaum', 'Pearson', 2017, 5],
            ['Kecerdasan Buatan', 'Stuart Russell', 'Prentice Hall', 2020, 3],
            ['Sistem Operasi Modern', 'Andrew Tanenbaum', 'Pearson', 2016, 4],
            ['Metodologi Penelitian', 'Sugiyono', 'Alfabeta', 2022, 12],
            ['Statistika untuk Penelitian', 'Sugiyono', 'Alfabeta', 2021, 9],
            ['Desain Antarmuka Pengguna', 'Ben Shneiderman', 'Erlangga', 2018, 5],
            ['Keamanan Informasi', 'Dedi Setiawan', 'Graha Ilmu', 2020, 6],
        ];

        foreach ($data as [$judul, $penulis, $penerbit, $tahun, $stok]) {
            Buku::updateOrCreate(
                ['judul' => $judul],
                ['penulis' => $penulis, 'penerbit' => $penerbit, 'tahun_terbit' => $tahun, 'stok' => $stok],
            );
        }
    }
}
