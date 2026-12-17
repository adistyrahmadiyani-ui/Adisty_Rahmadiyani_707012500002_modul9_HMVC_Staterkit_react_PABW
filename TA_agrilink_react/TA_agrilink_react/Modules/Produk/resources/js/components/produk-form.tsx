import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import NativeSelect from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Kategori, Produk } from '../types';

/**
 * Form tambah/ubah produk memakai useForm() + upload file.
 * Berkas dikirim sebagai multipart; untuk "ubah" dipakai POST + _method=put
 * karena PHP tidak membaca multipart pada request PUT.
 */
export default function ProdukForm({
    produk,
    kategoriList,
}: {
    produk?: Produk;
    kategoriList: Kategori[];
}) {
    const form = useForm<{
        kategori_id: string;
        nama_produk: string;
        harga: string;
        stok: string;
        lokasi_petani: string;
        deskripsi: string;
        foto: File | null;
        sertifikat: File | null;
        hapus_sertifikat: boolean;
        _method?: string;
    }>({
        kategori_id: produk ? String(produk.kategori_id) : '',
        nama_produk: produk?.nama_produk ?? '',
        harga: produk ? String(Math.round(Number(produk.harga))) : '',
        stok: produk ? String(produk.stok) : '',
        lokasi_petani: produk?.lokasi_petani ?? '',
        deskripsi: produk?.deskripsi ?? '',
        foto: null,
        sertifikat: null,
        hapus_sertifikat: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (produk) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(`/produk/${produk.id}`, { forceFormData: true });
        } else {
            form.post('/produk', { forceFormData: true });
        }
    };

    return (
        <form onSubmit={submit} className="grid max-w-2xl gap-5">
            <div className="grid gap-2">
                <Label htmlFor="nama_produk">Nama produk</Label>
                <Input
                    id="nama_produk"
                    value={form.data.nama_produk}
                    onChange={(e) =>
                        form.setData('nama_produk', e.target.value)
                    }
                    aria-invalid={!!form.errors.nama_produk}
                />
                <InputError message={form.errors.nama_produk} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="kategori_id">Kategori</Label>
                <NativeSelect
                    id="kategori_id"
                    value={form.data.kategori_id}
                    onChange={(e) =>
                        form.setData('kategori_id', e.target.value)
                    }
                    aria-invalid={!!form.errors.kategori_id}
                >
                    <option value="">— Pilih kategori —</option>
                    {kategoriList.map((kategori) => (
                        <option key={kategori.id} value={kategori.id}>
                            {kategori.nama_kategori}
                        </option>
                    ))}
                </NativeSelect>
                <InputError message={form.errors.kategori_id} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="harga">Harga (Rp)</Label>
                    <Input
                        id="harga"
                        type="number"
                        min={0}
                        value={form.data.harga}
                        onChange={(e) => form.setData('harga', e.target.value)}
                        aria-invalid={!!form.errors.harga}
                    />
                    <InputError message={form.errors.harga} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="stok">Stok</Label>
                    <Input
                        id="stok"
                        type="number"
                        min={0}
                        value={form.data.stok}
                        onChange={(e) => form.setData('stok', e.target.value)}
                        aria-invalid={!!form.errors.stok}
                    />
                    <InputError message={form.errors.stok} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="lokasi_petani">Lokasi / petani</Label>
                <Input
                    id="lokasi_petani"
                    value={form.data.lokasi_petani}
                    onChange={(e) =>
                        form.setData('lokasi_petani', e.target.value)
                    }
                    aria-invalid={!!form.errors.lokasi_petani}
                />
                <InputError message={form.errors.lokasi_petani} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="deskripsi">Deskripsi</Label>
                <textarea
                    id="deskripsi"
                    rows={4}
                    value={form.data.deskripsi}
                    onChange={(e) => form.setData('deskripsi', e.target.value)}
                    aria-invalid={!!form.errors.deskripsi}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
                />
                <InputError message={form.errors.deskripsi} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="foto">
                    Foto produk (jpg/png, maks. 2 MB)
                    {produk ? ' — kosongkan jika tidak diganti' : ''}
                </Label>
                <Input
                    id="foto"
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={(e) =>
                        form.setData('foto', e.target.files?.[0] ?? null)
                    }
                    aria-invalid={!!form.errors.foto}
                />
                {produk?.foto_url && (
                    <img
                        src={produk.foto_url}
                        alt={produk.nama_produk}
                        className="h-24 w-36 rounded-md border object-cover"
                    />
                )}
                <InputError message={form.errors.foto} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="sertifikat">
                    Sertifikat (PDF, opsional, maks. 2 MB)
                </Label>
                <Input
                    id="sertifikat"
                    type="file"
                    accept=".pdf"
                    onChange={(e) =>
                        form.setData('sertifikat', e.target.files?.[0] ?? null)
                    }
                    aria-invalid={!!form.errors.sertifikat}
                />
                {produk?.sertifikat_url && (
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <a
                            href={produk.sertifikat_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline underline-offset-4"
                        >
                            Lihat sertifikat saat ini
                        </a>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.data.hapus_sertifikat}
                                onChange={(e) =>
                                    form.setData(
                                        'hapus_sertifikat',
                                        e.target.checked,
                                    )
                                }
                            />
                            Hapus sertifikat
                        </label>
                    </div>
                )}
                <InputError message={form.errors.sertifikat} />
            </div>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/produk">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
