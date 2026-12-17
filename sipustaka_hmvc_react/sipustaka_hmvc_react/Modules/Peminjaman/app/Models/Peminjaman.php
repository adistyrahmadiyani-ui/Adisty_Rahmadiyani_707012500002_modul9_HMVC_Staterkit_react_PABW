<?php

namespace Modules\Peminjaman\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;
use Modules\Buku\Models\Buku;

class Peminjaman extends Model
{
    public const STATUS = ['Dipinjam', 'Dikembalikan'];

    protected $table = 'peminjamans';

    protected $fillable = [
        'user_id', 'buku_id',
        'nama_peminjam', 'judul_buku', 'tanggal_pinjam', 'tanggal_kembali',
        'status', 'bukti', 'nama_bukti',
    ];

    /** Path internal disembunyikan dari JSON; yang dikirim ke React hanya bukti_url. */
    protected $hidden = ['bukti'];

    protected $appends = ['bukti_url'];

    protected function casts(): array
    {
        return [
            'tanggal_pinjam' => 'date:Y-m-d',
            'tanggal_kembali' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function buku(): BelongsTo
    {
        return $this->belongsTo(Buku::class);
    }

    /** URL publik berkas bukti (butuh `php artisan storage:link`), atau null. */
    protected function buktiUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->bukti ? asset('storage/'.$this->bukti) : null);
    }
}
