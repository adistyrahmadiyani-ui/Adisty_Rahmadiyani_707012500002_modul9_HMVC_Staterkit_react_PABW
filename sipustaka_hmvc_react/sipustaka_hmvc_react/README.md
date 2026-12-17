# SiPustaka — Laravel React Starter Kit + HMVC

Aplikasi perpustakaan kampus. Admin (petugas) mengelola buku & user; user (anggota) melihat buku dan mencatat peminjaman.

## Modul HMVC (`Modules/`)

| Modul              | Jenis                                                       | Akses                                               |
| ------------------ | ----------------------------------------------------------- | --------------------------------------------------- |
| **Buku**           | CRUD **Inertia** (`useForm`), cari + pagination             | admin: CRUD; user: lihat                            |
| **Peminjaman**     | CRUD **AJAX** (`fetch`) + upload bukti (jpg/png/pdf ≤ 2 MB) | admin & user                                        |
| **UserManagement** | CRUD Inertia                                                | admin (tidak bisa hapus/turunkan role akun sendiri) |

Authentication (register/login/logout) memakai Fortify bawaan di luar modul. Register selalu menjadi `user`.
Middleware `role` (alias di `bootstrap/app.php`), menu sidebar per role lewat shared props `menus`, error 403 tampil sebagai halaman React.

## Instalasi

```bash
composer install
cp .env.example .env
php artisan key:generate
# buat database db_sipustaka
php artisan migrate --seed
php artisan storage:link
npm install
npm run dev        # terminal 1
php artisan serve  # terminal 2
```

Akun uji (password `password`): `admin@sipustaka.test`, `user@sipustaka.test`. Uji otomatis: `php artisan test`.

## Dari nol (sesuai soal)

```bash
laravel new sipustaka_hmvc_react --react     # lalu buat DB db_sipustaka, atur .env
composer require nwidart/laravel-modules wikimedia/composer-merge-plugin
# composer.json -> "extra": {"merge-plugin": {"include": ["Modules/*/composer.json"]}}
php artisan module:make Buku Peminjaman UserManagement
```

Lalu salin isi project ini (resolve halaman modul di `resources/js/app.tsx`, `@source '../../Modules/**/*.tsx'` di `resources/css/app.css`).

## Bukti untuk laporan

1. **403**: login sebagai user → buka `/admin/users` atau `/buku/create`.
2. **AJAX**: `/peminjaman` → DevTools → Network → _Fetch/XHR_ saat tambah/ubah/hapus.
3. **Storage**: `storage/app/public/bukti_peminjaman` dan kolom `bukti` tabel `peminjamans` di phpMyAdmin.
