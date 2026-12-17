<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Buku\Models\Buku;
use Modules\Peminjaman\Models\Peminjaman;
use Tests\TestCase;

class SipustakaTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function member(): User
    {
        return User::factory()->create();
    }

    private function buku(int $stok = 3, string $judul = 'Pemrograman Web'): Buku
    {
        return Buku::create([
            'judul' => $judul,
            'penulis' => 'Taylor Otwell',
            'penerbit' => 'Pustaka',
            'tahun_terbit' => 2024,
            'stok' => $stok,
        ]);
    }

    private function dataPeminjaman(Buku $buku, array $override = []): array
    {
        return array_merge([
            'buku_id' => $buku->id,
            'tanggal_pinjam' => '2026-11-01',
            'tanggal_kembali' => '2026-11-08',
            'bukti' => UploadedFile::fake()->image('bukti.jpg'),
        ], $override);
    }

    public function test_register_selalu_menghasilkan_role_user(): void
    {
        $this->post('/register', [
            'name' => 'Anggota Baru',
            'email' => 'baru@example.com',
            'password' => 'password-12345',
            'password_confirmation' => 'password-12345',
            'role' => 'admin', // upaya menyisipkan role admin harus diabaikan
        ]);

        $this->assertSame('user', User::where('email', 'baru@example.com')->value('role'));
    }

    public function test_halaman_khusus_admin_memberi_403_untuk_user(): void
    {
        $this->actingAs($this->member())->get('/admin/users')->assertForbidden();
        $this->actingAs($this->member())->get('/buku/create')->assertForbidden();
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get('/buku')->assertRedirect('/login');
        $this->get('/peminjaman')->assertRedirect('/login');
        $this->get('/admin/users')->assertRedirect('/login');
    }

    public function test_user_hanya_melihat_buku_dan_tidak_bisa_menambah(): void
    {
        $this->actingAs($this->member())->get('/buku')->assertOk();

        $this->actingAs($this->member())->post('/buku', [
            'judul' => 'X', 'penulis' => 'Y', 'penerbit' => 'Z', 'tahun_terbit' => 2020, 'stok' => 1,
        ])->assertForbidden();
    }

    public function test_admin_mengelola_buku_dan_validasi_berjalan(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/buku', [])->assertSessionHasErrors(['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok']);

        $this->actingAs($admin)->post('/buku', [
            'judul' => 'Laravel', 'penulis' => 'Taylor', 'penerbit' => 'Pustaka', 'tahun_terbit' => 2024, 'stok' => 3,
        ])->assertRedirect('/buku');

        $buku = Buku::firstOrFail();

        $this->actingAs($admin)->put("/buku/{$buku->id}", [
            'judul' => 'Laravel 13', 'penulis' => 'Taylor', 'penerbit' => 'Pustaka', 'tahun_terbit' => 2025, 'stok' => 5,
        ])->assertRedirect('/buku');
        $this->assertSame('Laravel 13', $buku->fresh()->judul);

        $this->actingAs($admin)->delete("/buku/{$buku->id}")->assertRedirect('/buku');
        $this->assertDatabaseCount('bukus', 0);
    }

    public function test_peminjaman_ajax_tambah_ubah_hapus_beserta_berkas(): void
    {
        Storage::fake('public');
        $user = $this->member();
        $admin = $this->admin();
        $buku = $this->buku(2);

        $this->actingAs($user)->postJson('/peminjaman', $this->dataPeminjaman($buku))->assertCreated();

        $peminjaman = Peminjaman::firstOrFail();
        $this->assertSame($user->id, $peminjaman->user_id);
        $this->assertSame($buku->id, $peminjaman->buku_id);
        $this->assertSame($user->name, $peminjaman->nama_peminjam);
        $this->assertSame('Pemrograman Web', $peminjaman->judul_buku);
        $this->assertSame(1, $buku->fresh()->stok);
        Storage::disk('public')->assertExists($peminjaman->bukti);
        $this->actingAs($user)->getJson('/peminjaman/data')->assertOk()->assertJsonCount(1, 'data');

        // Admin mengubah status dan bukti; buku kembali tersedia.
        $lama = $peminjaman->bukti;
        $this->actingAs($admin)->postJson("/peminjaman/{$peminjaman->id}", $this->dataPeminjaman($buku, [
            '_method' => 'PUT',
            'user_id' => $user->id,
            'status' => 'Dikembalikan',
            'bukti' => UploadedFile::fake()->create('baru.pdf', 100, 'application/pdf'),
        ]))->assertOk();

        $peminjaman->refresh();
        $this->assertSame('Dikembalikan', $peminjaman->status);
        $this->assertSame(2, $buku->fresh()->stok);
        Storage::disk('public')->assertMissing($lama);
        Storage::disk('public')->assertExists($peminjaman->bukti);

        // Hapus data yang sudah dikembalikan tidak menambah stok lagi.
        $this->actingAs($user)->deleteJson("/peminjaman/{$peminjaman->id}")->assertOk();
        Storage::disk('public')->assertMissing($peminjaman->bukti);
        $this->assertDatabaseCount('peminjamans', 0);
        $this->assertSame(2, $buku->fresh()->stok);
    }

    public function test_user_hanya_dapat_melihat_dan_mengelola_peminjamannya_sendiri(): void
    {
        Storage::fake('public');
        $pemilik = $this->member();
        $anggotaLain = $this->member();
        $buku = $this->buku(3);

        $this->actingAs($pemilik)->postJson('/peminjaman', $this->dataPeminjaman($buku))->assertCreated();
        $milikPemilik = Peminjaman::firstOrFail();

        $this->actingAs($anggotaLain)->postJson('/peminjaman', $this->dataPeminjaman($buku))->assertCreated();
        $milikAnggotaLain = Peminjaman::latest('id')->firstOrFail();

        $this->actingAs($pemilik)
            ->getJson('/peminjaman/data')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $milikPemilik->id);

        $this->actingAs($pemilik)->getJson("/peminjaman/{$milikAnggotaLain->id}")->assertNotFound();
        $this->actingAs($pemilik)->postJson("/peminjaman/{$milikAnggotaLain->id}", [
            '_method' => 'PUT',
            ...$this->dataPeminjaman($buku),
        ])->assertNotFound();
        $this->actingAs($pemilik)->deleteJson("/peminjaman/{$milikAnggotaLain->id}")->assertNotFound();

        $this->actingAs($pemilik)->postJson("/peminjaman/{$milikPemilik->id}", [
            '_method' => 'PUT',
            ...$this->dataPeminjaman($buku, ['status' => 'Dikembalikan']),
        ])->assertUnprocessable()->assertJsonValidationErrors(['status']);
    }

    public function test_peminjaman_menolak_buku_habis_dan_menghapus_aktif_mengembalikan_stok(): void
    {
        Storage::fake('public');
        $user = $this->member();
        $buku = $this->buku(1);

        $this->actingAs($user)->postJson('/peminjaman', $this->dataPeminjaman($buku))->assertCreated();
        $peminjaman = Peminjaman::firstOrFail();
        $this->assertSame(0, $buku->fresh()->stok);

        $this->actingAs($user)->postJson('/peminjaman', $this->dataPeminjaman($buku))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['buku_id']);
        $this->assertDatabaseCount('peminjamans', 1);

        $this->actingAs($user)->deleteJson("/peminjaman/{$peminjaman->id}")->assertOk();
        $this->assertSame(1, $buku->fresh()->stok);
    }

    public function test_peminjaman_lama_tanpa_pemilik_hanya_tampil_ke_admin(): void
    {
        $legacy = Peminjaman::create([
            'nama_peminjam' => 'Peminjam Lama',
            'judul_buku' => 'Buku Lama',
            'tanggal_pinjam' => '2026-11-01',
            'tanggal_kembali' => '2026-11-08',
            'status' => 'Dipinjam',
        ]);

        $this->actingAs($this->member())->getJson('/peminjaman/data')->assertOk()->assertJsonCount(0, 'data');
        $this->actingAs($this->admin())
            ->getJson('/peminjaman/data')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $legacy->id);
    }

    public function test_peminjaman_validasi_422(): void
    {
        Storage::fake('public');
        $buku = $this->buku();

        $this->actingAs($this->member())->postJson('/peminjaman', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['buku_id', 'tanggal_pinjam', 'tanggal_kembali', 'bukti']);

        $this->actingAs($this->member())->postJson('/peminjaman', $this->dataPeminjaman($buku, [
            'bukti' => UploadedFile::fake()->create('besar.pdf', 3000, 'application/pdf'),
        ]))->assertUnprocessable()->assertJsonValidationErrors(['bukti']);
    }

    public function test_admin_tidak_bisa_menghapus_atau_menurunkan_role_sendiri(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->delete("/admin/users/{$admin->id}");
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        $this->actingAs($admin)->put("/admin/users/{$admin->id}", [
            'name' => $admin->name, 'email' => $admin->email, 'role' => 'user',
        ])->assertSessionHasErrors('role');
        $this->assertSame('admin', $admin->fresh()->role);
    }

    public function test_admin_dapat_menambah_mengubah_role_dan_menghapus_user_lain(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/users', [
            'name' => 'Anggota', 'email' => 'anggota@example.com', 'role' => 'user',
            'password' => 'password-12345', 'password_confirmation' => 'password-12345',
        ])->assertRedirect('/admin/users');

        $anggota = User::where('email', 'anggota@example.com')->firstOrFail();

        $this->actingAs($admin)->put("/admin/users/{$anggota->id}", [
            'name' => 'Anggota', 'email' => 'anggota@example.com', 'role' => 'admin',
        ])->assertRedirect('/admin/users');
        $this->assertSame('admin', $anggota->fresh()->role);

        $this->actingAs($admin)->delete("/admin/users/{$anggota->id}")->assertRedirect('/admin/users');
        $this->assertDatabaseMissing('users', ['id' => $anggota->id]);
    }
}
