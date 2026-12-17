<?php

namespace Modules\Peminjaman\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Peminjaman\Models\Peminjaman;

class PeminjamanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('admin', 'user') ?? false;
    }

    /** Bukti wajib saat tambah; opsional saat ubah (berkas lama dipertahankan). */
    public function rules(): array
    {
        $isAdmin = $this->user()?->isAdmin() ?? false;
        $sedangMengubah = $this->route('peminjaman') !== null;

        return [
            'user_id' => $isAdmin
                ? ['required', 'integer', Rule::exists('users', 'id')->where('role', 'user')]
                : ['prohibited'],
            'buku_id' => ['required', 'integer', 'exists:bukus,id'],
            'tanggal_pinjam' => ['required', 'date'],
            'tanggal_kembali' => ['required', 'date', 'after_or_equal:tanggal_pinjam'],
            'status' => $isAdmin && $sedangMengubah
                ? ['required', Rule::in(Peminjaman::STATUS)]
                : ['prohibited'],
            'bukti' => [$sedangMengubah ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.required' => 'Anggota wajib dipilih.',
            'user_id.exists' => 'Akun anggota yang dipilih tidak valid.',
            'buku_id.required' => 'Buku wajib dipilih.',
            'buku_id.exists' => 'Buku yang dipilih tidak ditemukan.',
            'tanggal_pinjam.required' => 'Tanggal pinjam wajib diisi.',
            'tanggal_pinjam.date' => 'Tanggal pinjam tidak valid.',
            'tanggal_kembali.required' => 'Tanggal kembali wajib diisi.',
            'tanggal_kembali.date' => 'Tanggal kembali tidak valid.',
            'tanggal_kembali.after_or_equal' => 'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
            'status.required' => 'Status wajib dipilih.',
            'status.in' => 'Status harus Dipinjam atau Dikembalikan.',
            'bukti.required' => 'Bukti peminjaman wajib diunggah.',
            'bukti.file' => 'Bukti harus berupa berkas.',
            'bukti.mimes' => 'Bukti harus berformat jpg, jpeg, png, atau pdf.',
            'bukti.max' => 'Ukuran bukti maksimal 2 MB.',
            'bukti.uploaded' => 'Bukti gagal diunggah. Pastikan ukuran maksimal 2 MB.',
        ];
    }
}
