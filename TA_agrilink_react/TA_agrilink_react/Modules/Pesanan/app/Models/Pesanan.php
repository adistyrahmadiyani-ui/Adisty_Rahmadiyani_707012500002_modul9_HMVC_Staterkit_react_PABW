<?php

namespace Modules\Pesanan\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Modules\Produk\Models\Produk;

class Pesanan extends Model
{
    public const STATUS = ['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan'];

    protected $table = 'pesanan';

    protected $fillable = [
        'user_id', 'nama_pembeli', 'produk_id', 'jumlah', 'total_harga',
        'alamat_pengiriman', 'tanggal_pesan', 'status', 'bukti_pembayaran', 'nama_bukti',
    ];

    /** Path internal disembunyikan dari JSON; yang dikirim ke React hanya bukti_url. */
    protected $hidden = ['bukti_pembayaran'];

    protected $appends = ['bukti_url'];

    protected function casts(): array
    {
        return [
            'tanggal_pesan' => 'date:Y-m-d',
            'jumlah' => 'integer',
            'total_harga' => 'integer',
        ];
    }

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'produk_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /** URL terlindungi untuk membuka bukti pembayaran, atau null bila berkas hilang. */
    protected function buktiUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->bukti_pembayaran && Storage::disk('local')->exists($this->bukti_pembayaran)
            ? route('pesanan.bukti', $this->id)
            : null);
    }
}
