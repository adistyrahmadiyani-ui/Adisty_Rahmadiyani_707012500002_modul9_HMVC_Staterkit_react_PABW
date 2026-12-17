import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Paginated } from '@/types';
import type { Buku } from '../types';

type Props = {
    bukus: Paginated<Buku>;
    filters: { search: string };
    canManage: boolean;
};

export default function BukuIndex({ bukus, filters, canManage }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [target, setTarget] = useState<Buku | null>(null);
    const [deleting, setDeleting] = useState(false);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/buku',
            { search: search || undefined },
            { preserveState: true, replace: true },
        );
    };

    const destroy = () => {
        if (!target) {
            return;
        }

        router.delete(`/buku/${target.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Buku" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Data Buku</h1>
                        <p className="text-sm text-muted-foreground">
                            {canManage
                                ? 'Kelola koleksi buku perpustakaan.'
                                : 'Daftar koleksi buku perpustakaan.'}
                        </p>
                    </div>
                    {canManage && (
                        <Button asChild>
                            <Link href="/buku/create">
                                <Plus /> Tambah Buku
                            </Link>
                        </Button>
                    )}
                </div>

                <form onSubmit={submitSearch} className="flex max-w-md gap-2">
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul, penulis, atau penerbit…"
                    />
                    <Button type="submit" variant="secondary">
                        <Search /> Cari
                    </Button>
                </form>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">Judul</th>
                                <th className="px-4 py-3">Penulis</th>
                                <th className="px-4 py-3">Penerbit</th>
                                <th className="px-4 py-3">Tahun</th>
                                <th className="px-4 py-3">Stok</th>
                                {canManage && (
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {bukus.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={canManage ? 7 : 6}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Tidak ada buku yang ditemukan.
                                    </td>
                                </tr>
                            )}
                            {bukus.data.map((buku, index) => (
                                <tr key={buku.id} className="border-t">
                                    <td className="px-4 py-3">
                                        {(bukus.from ?? 1) + index}
                                    </td>
                                    <td className="px-4 py-3 font-medium">
                                        {buku.judul}
                                    </td>
                                    <td className="px-4 py-3">
                                        {buku.penulis}
                                    </td>
                                    <td className="px-4 py-3">
                                        {buku.penerbit}
                                    </td>
                                    <td className="px-4 py-3">
                                        {buku.tahun_terbit}
                                    </td>
                                    <td className="px-4 py-3">{buku.stok}</td>
                                    {canManage && (
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={`/buku/${buku.id}/edit`}
                                                    >
                                                        <Pencil /> Ubah
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        setTarget(buku)
                                                    }
                                                >
                                                    <Trash2 /> Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={bukus} />
            </div>

            <ConfirmDeleteDialog
                open={target !== null}
                description={`Buku "${target?.judul ?? ''}" akan dihapus permanen.`}
                processing={deleting}
                onCancel={() => setTarget(null)}
                onConfirm={destroy}
            />
        </>
    );
}

BukuIndex.layout = {
    breadcrumbs: [{ title: 'Buku', href: '/buku' }],
};
