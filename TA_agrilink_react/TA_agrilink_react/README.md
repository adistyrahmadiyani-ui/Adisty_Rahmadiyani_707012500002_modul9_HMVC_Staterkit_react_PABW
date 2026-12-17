# Agrilink ID — Laravel React Starter Kit + HMVC

Marketplace hasil tani. Dibangun di atas **Laravel React Starter Kit** (Fortify + Inertia + React) dengan arsitektur **HMVC** (`nwidart/laravel-modules`).

## Modul HMVC (`Modules/`)

| Modul        | Jenis                        | Akses           | Isi                                                                                                                  |
| ------------ | ---------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Produk**   | CRUD **Inertia** (`useForm`) | admin & petani  | CRUD produk, upload foto (jpg/png) & sertifikat (pdf), cari + pagination; petani hanya mengelola produk miliknya     |
| **Pesanan**  | CRUD **AJAX** (`fetch`)      | admin & pembeli | 7 item (nama_pembeli, produk, jumlah, alamat, tanggal, status, bukti_pembayaran) + upload bukti (jpg/png/pdf ≤ 2 MB) |
| **Agrilink** | Inertia                      | publik          | katalog + daftar petani                                                                                              |
| **Profil**   | Inertia                      | login           | profil pengguna                                                                                                      |

Halaman modul ditulis dengan React di `Modules/*/resources/js/pages` dan di-resolve oleh `resources/js/app.tsx`.

## Role & otorisasi

- `admin`, `petani`, dan `pembeli` (kolom `users.role`). Register Fortify default ke `pembeli`; pendaftar dapat memilih `petani`, tetapi tidak dapat memilih `admin` (`CreateNewUser`).
- Middleware `role` (`app/Http/Middleware/EnsureUserHasRole.php`, alias di `bootstrap/app.php`): `/produk` hanya untuk `admin` dan `petani`; petani dibatasi ke produk miliknya dan pembeli menerima **403**.
- Menu sidebar disaring per role lewat shared props `menus` (`HandleInertiaRequests`).
- Pembeli hanya melihat/mengubah pesanannya sendiri, dan hanya saat status `Menunggu`.
- Semua halaman pengelolaan data (`/produk`, `/pesanan`, `/profil`, `/agrilink/petani`) wajib login.

## Instalasi

```bash
composer install            # termasuk nwidart/laravel-modules & composer-merge-plugin
cp .env.example .env
php artisan key:generate
# buat database db_agrilink di phpMyAdmin/MySQL
php artisan migrate --seed
php artisan storage:link
npm install
npm run dev                 # terminal 1
php artisan serve           # terminal 2
```

Akun uji: `admin@agrilink.id` / `AdminAgrilink#2026`; `pembeli@agrilink.id` / `password`.

Uji otomatis: `php artisan test`.

## Bukti untuk laporan

1. **403**: login sebagai pembeli → buka `/produk`; petani juga menerima **403** saat membuka produk milik petani lain.
2. **AJAX**: login → `/pesanan`, DevTools → Network → filter _Fetch/XHR_, lakukan tambah/ubah/hapus (`/pesanan/data`, `POST /pesanan`, dst.).
3. **Storage**: berkas bukti disimpan privat di `storage/app/private/pesanan/bukti-pembayaran`, dibuka melalui route terautentikasi, dan path-nya tersimpan di kolom `bukti_pembayaran` tabel `pesanan`.
