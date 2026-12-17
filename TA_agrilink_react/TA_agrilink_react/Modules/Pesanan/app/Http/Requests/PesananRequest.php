<?php

namespace Modules\Pesanan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Pesanan\Models\Pesanan;
use Modules\Produk\Models\Produk;

class PesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // admin dan pembeli sudah dibatasi middleware role pada route
    }

    /**
     * Bukti pembayaran wajib saat tambah; opsional saat ubah (berkas lama dipertahankan).
     * Status hanya diisi admin; pembeli selalu memulai dari "Menunggu".
     */
    public function rules(): array
    {
        $sedangMengubah = $this->route('pesanan') !== null;
        $admin = $this->user()?->isAdmin() ?? false;

        return [
            'nama_pembeli' => ['required', 'string', 'max:255'],
            'produk_id' => ['required', 'integer', 'exists:produk,id'],
            'jumlah' => ['required', 'integer', 'min:1', 'max:10000'],
            'alamat_pengiriman' => ['required', 'string', 'max:500'],
            'tanggal_pesan' => ['required', 'date'],
            'status' => [$admin ? 'required' : 'nullable', Rule::in(Pesanan::STATUS)],
            'bukti_pembayaran' => [$sedangMengubah ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    /** Jumlah pesanan tidak boleh melebihi stok produk. */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->hasAny(['produk_id', 'jumlah'])) {
                    return;
                }

                $produk = Produk::find($this->input('produk_id'));

                if ($produk && (int) $this->input('jumlah') > $produk->stok) {
                    $validator->errors()->add('jumlah', "Jumlah melebihi stok tersedia ({$produk->stok}).");
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'nama_pembeli.required' => 'Nama pembeli wajib diisi.',
            'produk_id.required' => 'Produk wajib dipilih.',
            'produk_id.exists' => 'Produk yang dipilih tidak valid.',
            'jumlah.required' => 'Jumlah wajib diisi.',
            'jumlah.integer' => 'Jumlah harus berupa angka bulat.',
            'jumlah.min' => 'Jumlah minimal 1.',
            'alamat_pengiriman.required' => 'Alamat pengiriman wajib diisi.',
            'alamat_pengiriman.max' => 'Alamat pengiriman maksimal 500 karakter.',
            'tanggal_pesan.required' => 'Tanggal pesan wajib diisi.',
            'tanggal_pesan.date' => 'Tanggal pesan tidak valid.',
            'status.required' => 'Status wajib dipilih.',
            'status.in' => 'Status tidak valid.',
            'bukti_pembayaran.required' => 'Bukti pembayaran wajib diunggah.',
            'bukti_pembayaran.file' => 'Bukti pembayaran harus berupa berkas.',
            'bukti_pembayaran.mimes' => 'Bukti pembayaran harus berformat jpg, jpeg, png, atau pdf.',
            'bukti_pembayaran.max' => 'Ukuran bukti pembayaran maksimal 2 MB.',
            'bukti_pembayaran.uploaded' => 'Bukti pembayaran gagal diunggah. Pastikan ukuran maksimal 2 MB.',
        ];
    }
}
