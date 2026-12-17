import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Buku } from '../types';

/** Form tambah/ubah buku memakai useForm(); pesan error tampil di bawah tiap input. */
export default function BukuForm({ buku }: { buku?: Buku }) {
    const form = useForm({
        judul: buku?.judul ?? '',
        penulis: buku?.penulis ?? '',
        penerbit: buku?.penerbit ?? '',
        tahun_terbit: String(buku?.tahun_terbit ?? new Date().getFullYear()),
        stok: String(buku?.stok ?? 0),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (buku) {
            form.put(`/buku/${buku.id}`);
        } else {
            form.post('/buku');
        }
    };

    return (
        <form onSubmit={submit} className="grid max-w-2xl gap-5">
            <div className="grid gap-2">
                <Label htmlFor="judul">Judul</Label>
                <Input
                    id="judul"
                    value={form.data.judul}
                    onChange={(e) => form.setData('judul', e.target.value)}
                    aria-invalid={!!form.errors.judul}
                />
                <InputError message={form.errors.judul} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="penulis">Penulis</Label>
                <Input
                    id="penulis"
                    value={form.data.penulis}
                    onChange={(e) => form.setData('penulis', e.target.value)}
                    aria-invalid={!!form.errors.penulis}
                />
                <InputError message={form.errors.penulis} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="penerbit">Penerbit</Label>
                <Input
                    id="penerbit"
                    value={form.data.penerbit}
                    onChange={(e) => form.setData('penerbit', e.target.value)}
                    aria-invalid={!!form.errors.penerbit}
                />
                <InputError message={form.errors.penerbit} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="tahun_terbit">Tahun terbit</Label>
                    <Input
                        id="tahun_terbit"
                        type="number"
                        value={form.data.tahun_terbit}
                        onChange={(e) =>
                            form.setData('tahun_terbit', e.target.value)
                        }
                        aria-invalid={!!form.errors.tahun_terbit}
                    />
                    <InputError message={form.errors.tahun_terbit} />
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

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/buku">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
