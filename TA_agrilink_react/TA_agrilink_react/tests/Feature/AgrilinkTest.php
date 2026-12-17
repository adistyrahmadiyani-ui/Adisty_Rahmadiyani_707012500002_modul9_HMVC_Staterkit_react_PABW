<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Pesanan\Models\Pesanan;
use Modules\Produk\Models\KategoriProduk;
use Modules\Produk\Models\Produk;
use Tests\TestCase;

class AgrilinkTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function pembeli(): User
    {
        return User::factory()->create();
    }

    private function petani(): User
    {
        return User::factory()->petani()->create();
    }

    private function produk(): Produk
    {
        $kategori = KategoriProduk::create(['nama_kategori' => 'Sayuran']);

        return Produk::create([
            'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat', 'harga' => 10000,
            'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg',
        ]);
    }

    private function dataPesanan(Produk $produk, array $o = []): array
    {
        return array_merge([
            'nama_pembeli' => 'Budi', 'produk_id' => $produk->id, 'jumlah' => 2,
            'alamat_pengiriman' => 'Jl. Mawar 1', 'tanggal_pesan' => '2026-11-20',
            'bukti_pembayaran' => UploadedFile::fake()->image('bayar.jpg'),
        ], $o);
    }

    public function test_katalog_publik_dan_halaman_terproteksi(): void
    {
        $this->get('/agrilink')->assertOk();
        $this->get('/pesanan')->assertRedirect('/login');
        $this->get('/produk')->assertRedirect('/login');
        $this->getJson('/pesanan/data')->assertUnauthorized();
    }

    public function test_katalog_hanya_menampilkan_produk_dengan_foto(): void
    {
        Storage::fake('public');
        $kategori = KategoriProduk::create(['nama_kategori' => 'Sayuran']);
        $produkDenganFoto = Produk::create([
            'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat dengan foto',
            'harga' => 10000, 'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg',
            'foto' => 'produk/foto/tomat.jpg',
        ]);
        Produk::create([
            'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat tanpa foto',
            'harga' => 10000, 'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg',
        ]);

        $this->get('/agrilink')
            ->assertInertia(fn (Assert $page) => $page
                ->has('produkList.data', 1)
                ->where('produkList.data.0.id', $produkDenganFoto->id)
                ->where('produkList.total', 1));
    }

    public function test_katalog_tidak_mengirim_url_foto_yang_file_nya_hilang(): void
    {
        $kategori = KategoriProduk::create(['nama_kategori' => 'Sayuran']);
        Produk::create([
            'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat tanpa berkas',
            'harga' => 10000, 'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg',
            'foto' => 'produk/foto/tidak-ada.jpg',
        ]);

        $this->get('/agrilink')
            ->assertInertia(fn (Assert $page) => $page
                ->where('produkList.data.0.foto_url', null));
    }

    public function test_register_defaults_to_pembeli_and_rejects_admin_role(): void
    {
        $this->post('/register', [
            'name' => 'Pembeli Baru', 'email' => 'pembeli@example.com',
            'password' => 'password-12345', 'password_confirmation' => 'password-12345',
        ]);

        $this->assertSame('pembeli', User::where('email', 'pembeli@example.com')->value('role'));

        $this->post('/logout');
        $this->post('/register', [
            'name' => 'Calon Admin', 'email' => 'admin-baru@example.com',
            'password' => 'password-12345', 'password_confirmation' => 'password-12345', 'role' => 'admin',
        ])->assertSessionHasErrors('role');

        $this->assertDatabaseMissing('users', ['email' => 'admin-baru@example.com']);
    }

    public function test_petani_can_register_and_manage_only_owned_products(): void
    {
        $this->post('/register', [
            'name' => 'Petani Baru', 'email' => 'petani@example.com',
            'password' => 'password-12345', 'password_confirmation' => 'password-12345', 'role' => 'petani',
        ]);

        $petani = User::where('email', 'petani@example.com')->firstOrFail();
        $petaniLain = $this->petani();
        $kategori = KategoriProduk::create(['nama_kategori' => 'Sayuran']);
        $produkPetani = Produk::create([
            'user_id' => $petani->id, 'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat Saya',
            'harga' => 10000, 'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg',
        ]);
        $produkPetaniLain = Produk::create([
            'user_id' => $petaniLain->id, 'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat Tetangga',
            'harga' => 11000, 'stok' => 15, 'lokasi_petani' => 'Kec. Jatibarang',
        ]);

        $this->actingAs($petani)->get('/produk')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('produkList.data', 1)
                ->where('produkList.data.0.id', $produkPetani->id));

        $this->actingAs($petani)->get("/produk/{$produkPetaniLain->id}/edit")->assertForbidden();
        $this->actingAs($petani)->get("/produk/{$produkPetaniLain->id}")->assertForbidden();
        $this->actingAs($petani)->delete("/produk/{$produkPetaniLain->id}")->assertForbidden();
        $this->actingAs($petani)->post("/produk/{$produkPetaniLain->id}", [
            '_method' => 'put',
        ])->assertForbidden();

        Storage::fake('public');
        $this->actingAs($petani)->post('/produk', [
            'kategori_id' => $kategori->id,
            'nama_produk' => 'Cabai Saya',
            'harga' => 20000,
            'stok' => 8,
            'lokasi_petani' => 'Kec. Sliyeg',
            'foto' => UploadedFile::fake()->image('cabai.jpg'),
        ])->assertRedirect('/produk');

        $this->assertDatabaseHas('produk', [
            'nama_produk' => 'Cabai Saya',
            'user_id' => $petani->id,
        ]);
    }

    public function test_pembeli_mendapat_403_di_halaman_admin(): void
    {
        $this->actingAs($this->pembeli())->get('/produk')->assertForbidden();
        $this->actingAs($this->pembeli())->get('/produk/create')->assertForbidden();
    }

    public function test_admin_crud_produk_dengan_upload(): void
    {
        Storage::fake('public');
        $kategori = KategoriProduk::create(['nama_kategori' => 'Buah']);

        $this->actingAs($this->admin())->post('/produk', [
            'kategori_id' => $kategori->id, 'nama_produk' => 'Mangga', 'harga' => 15000, 'stok' => 5,
            'lokasi_petani' => 'Kec. Sliyeg', 'foto' => UploadedFile::fake()->image('m.jpg'),
            'sertifikat' => UploadedFile::fake()->create('s.pdf', 50, 'application/pdf'),
        ])->assertRedirect('/produk');

        $produk = Produk::firstOrFail();
        Storage::disk('public')->assertExists($produk->foto);

        $this->actingAs($this->admin())->delete("/produk/{$produk->id}")->assertRedirect('/produk');
        Storage::disk('public')->assertMissing($produk->foto);
        Storage::disk('public')->assertMissing($produk->sertifikat);
    }

    public function test_admin_dapat_mencari_dan_memperbarui_produk_dengan_mengganti_foto(): void
    {
        Storage::fake('public');
        $kategori = KategoriProduk::create(['nama_kategori' => 'Sayuran']);
        $fotoLama = UploadedFile::fake()->image('lama.jpg')->store('produk/foto', 'public');
        $produk = Produk::create([
            'kategori_id' => $kategori->id, 'nama_produk' => 'Tomat Lama', 'harga' => 10000,
            'stok' => 20, 'lokasi_petani' => 'Kec. Sliyeg', 'foto' => $fotoLama,
        ]);
        $admin = $this->admin();

        $this->actingAs($admin)->get('/produk?search=Tomat')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('produkList.data', 1)
                ->where('produkList.data.0.id', $produk->id));

        $this->actingAs($admin)->post("/produk/{$produk->id}", [
            '_method' => 'put',
            'kategori_id' => $kategori->id,
            'nama_produk' => 'Tomat Baru',
            'harga' => 12000,
            'stok' => 15,
            'lokasi_petani' => 'Kec. Sliyeg',
            'deskripsi' => 'Tomat segar',
            'foto' => UploadedFile::fake()->image('baru.jpg'),
        ])->assertRedirect("/produk/{$produk->id}");

        $produk->refresh();
        $this->assertSame('Tomat Baru', $produk->nama_produk);
        $this->assertNotSame($fotoLama, $produk->foto);
        Storage::disk('public')->assertExists($produk->foto);
        Storage::disk('public')->assertMissing($fotoLama);
    }

    public function test_pesanan_ajax_tambah_ubah_hapus_dan_berkas(): void
    {
        Storage::fake('public');
        Storage::fake('local');
        $produk = $this->produk();
        $pembeli = $this->pembeli();

        $this->actingAs($pembeli)->postJson('/pesanan', $this->dataPesanan($produk))->assertCreated();

        $pesanan = Pesanan::firstOrFail();
        $this->assertSame(20000, $pesanan->total_harga);
        $this->assertSame('Menunggu', $pesanan->status);
        Storage::disk('local')->assertExists($pesanan->bukti_pembayaran);
        $this->actingAs($pembeli)->get("/pesanan/{$pesanan->id}/bukti")->assertOk();

        $lama = $pesanan->bukti_pembayaran;
        $this->actingAs($pembeli)->postJson("/pesanan/{$pesanan->id}", $this->dataPesanan($produk, [
            '_method' => 'PUT', 'jumlah' => 3,
            'bukti_pembayaran' => UploadedFile::fake()->create('baru.pdf', 80, 'application/pdf'),
        ]))->assertOk();

        $pesanan->refresh();
        $this->assertSame(30000, $pesanan->total_harga);
        Storage::disk('local')->assertMissing($lama);

        $this->actingAs($pembeli)->deleteJson("/pesanan/{$pesanan->id}")->assertOk();
        Storage::disk('local')->assertMissing($pesanan->bukti_pembayaran);
        $this->assertDatabaseCount('pesanan', 0);
    }

    public function test_pesanan_validasi_422_dan_batas_stok(): void
    {
        Storage::fake('public');
        $produk = $this->produk();

        $this->actingAs($this->pembeli())->postJson('/pesanan', [])
            ->assertUnprocessable()->assertJsonValidationErrors(['nama_pembeli', 'produk_id', 'jumlah', 'bukti_pembayaran']);

        $this->actingAs($this->pembeli())->postJson('/pesanan', $this->dataPesanan($produk, ['jumlah' => 999]))
            ->assertUnprocessable()->assertJsonValidationErrors(['jumlah']);
    }

    public function test_pembeli_tidak_bisa_mengakses_pesanan_orang_lain(): void
    {
        Storage::fake('local');
        $produk = $this->produk();
        $pemilik = $this->pembeli();

        $this->actingAs($pemilik)->postJson('/pesanan', $this->dataPesanan($produk))->assertCreated();
        $id = Pesanan::firstOrFail()->id;

        $this->actingAs($this->pembeli())->getJson("/pesanan/{$id}")->assertNotFound();
        $this->actingAs($this->pembeli())->get("/pesanan/{$id}/bukti")->assertNotFound();
        $this->actingAs($this->pembeli())->getJson('/pesanan/data')->assertJsonCount(0, 'data');
        $this->actingAs($this->admin())->getJson('/pesanan/data')->assertJsonCount(1, 'data');
        $this->actingAs($this->admin())->get("/pesanan/{$id}/bukti")->assertOk();
    }
}
