<?php

namespace Modules\Produk\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Produk\Models\Produk;

/**
 * Validasi form produk (tambah & ubah).
 * Foto wajib hanya saat menambah; saat mengubah boleh dikosongkan (foto lama dipertahankan).
 */
class ProdukRequest extends FormRequest
{
    /** Petani hanya boleh mengubah produk yang dimilikinya. */
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user?->isAdmin()) {
            return true;
        }

        $produk = $this->route('produk');

        return $user?->isPetani()
            && ($produk === null || ($produk instanceof Produk && $produk->user_id === $user->id));
    }

    public function rules(): array
    {
        $fotoWajib = $this->route('produk') === null;

        return [
            'kategori_id' => ['required', 'exists:kategori_produk,id'],
            'nama_produk' => ['required', 'string', 'max:255'],
            'harga' => ['required', 'numeric', 'min:0'],
            'stok' => ['required', 'integer', 'min:0'],
            'lokasi_petani' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            'foto' => [$fotoWajib ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            'sertifikat' => ['nullable', 'file', 'mimes:pdf', 'max:2048'],
            'hapus_sertifikat' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'kategori_id.required' => 'Kategori wajib dipilih.',
            'kategori_id.exists' => 'Kategori yang dipilih tidak valid.',
            'nama_produk.required' => 'Nama produk wajib diisi.',
            'nama_produk.max' => 'Nama produk maksimal 255 karakter.',
            'harga.required' => 'Harga wajib diisi.',
            'harga.numeric' => 'Harga harus berupa angka.',
            'harga.min' => 'Harga tidak boleh negatif.',
            'stok.required' => 'Stok wajib diisi.',
            'stok.integer' => 'Stok harus berupa bilangan bulat.',
            'stok.min' => 'Stok tidak boleh negatif.',
            'lokasi_petani.required' => 'Lokasi / petani wajib diisi.',
            'deskripsi.max' => 'Deskripsi maksimal 2000 karakter.',
            'foto.required' => 'Foto produk wajib diunggah.',
            'foto.image' => 'File foto harus berupa gambar.',
            'foto.mimes' => 'Foto harus berformat jpg, jpeg, atau png.',
            'foto.max' => 'Ukuran foto maksimal 2 MB.',
            'foto.uploaded' => 'Foto gagal diunggah. Pastikan ukuran maksimal 2 MB.',
            'sertifikat.mimes' => 'Sertifikat harus berformat PDF.',
            'sertifikat.max' => 'Ukuran sertifikat maksimal 2 MB.',
            'sertifikat.uploaded' => 'Sertifikat gagal diunggah. Pastikan ukuran maksimal 2 MB.',
        ];
    }
}
