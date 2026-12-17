<?php

namespace Modules\Produk\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Produk extends Model
{
    protected $table = 'produk';

    protected $fillable = [
        'user_id', 'kategori_id', 'nama_produk', 'harga', 'stok',
        'deskripsi', 'lokasi_petani', 'foto', 'sertifikat',
    ];

    protected $appends = ['foto_url', 'sertifikat_url'];

    public function kategori()
    {
        return $this->belongsTo(KategoriProduk::class, 'kategori_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /** URL foto (null jika belum ada). Butuh php artisan storage:link. */
    public function getFotoUrlAttribute(): ?string
    {
        return $this->foto && Storage::disk('public')->exists($this->foto)
            ? asset('storage/'.$this->foto)
            : null;
    }

    /** URL sertifikat PDF (null jika tidak ada). */
    public function getSertifikatUrlAttribute(): ?string
    {
        return $this->sertifikat && Storage::disk('public')->exists($this->sertifikat)
            ? asset('storage/'.$this->sertifikat)
            : null;
    }
}
