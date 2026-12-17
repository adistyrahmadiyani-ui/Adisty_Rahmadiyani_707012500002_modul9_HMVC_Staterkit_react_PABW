import { Head, Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { rupiah } from '@/lib/format';
import type { Paginated } from '@/types';
import type { Produk } from '../types';

type Props = {
    produkList: Paginated<Produk>;
    filters: { search: string };
};

export default function ProdukIndex({ produkList, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [target, setTarget] = useState<Produk | null>(null);
    const [deleting, setDeleting] = useState(false);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/produk',
            { search: search || undefined },
            { preserveState: true, replace: true },
        );
    };

    const destroy = () => {
        if (!target) {
            return;
        }

        router.delete(`/produk/${target.id}`, {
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
            <Head title="Kelola Produk" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Kelola Produk
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            CRUD produk hasil tani beserta foto dan sertifikat.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/produk/create">
                            <Plus /> Tambah Produk
                        </Link>
                    </Button>
                </div>

                <form onSubmit={submitSearch} className="flex max-w-md gap-2">
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama produk atau lokasi petani…"
                    />
                    <Button type="submit" variant="secondary">
                        <Search /> Cari
                    </Button>
                </form>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">Foto</th>
                                <th className="px-4 py-3">Produk</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Harga</th>
                                <th className="px-4 py-3">Stok</th>
                                <th className="px-4 py-3">Lokasi</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {produkList.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Tidak ada produk yang ditemukan.
                                    </td>
                                </tr>
                            )}
                            {produkList.data.map((produk) => (
                                <tr key={produk.id} className="border-t">
                                    <td className="px-4 py-3">
                                        {produk.foto_url ? (
                                            <img
                                                src={produk.foto_url}
                                                alt={produk.nama_produk}
                                                className="h-12 w-16 rounded border object-cover"
                                            />
                                        ) : (
                                            <span className="text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 font-medium">
                                        {produk.nama_produk}
                                    </td>
                                    <td className="px-4 py-3">
                                        {produk.kategori?.nama_kategori ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {rupiah(produk.harga)}
                                    </td>
                                    <td className="px-4 py-3">{produk.stok}</td>
                                    <td className="px-4 py-3">
                                        {produk.lokasi_petani}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                            >
                                                <Link
                                                    href={`/produk/${produk.id}`}
                                                >
                                                    <Eye /> Detail
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                            >
                                                <Link
                                                    href={`/produk/${produk.id}/edit`}
                                                >
                                                    <Pencil /> Ubah
                                                </Link>
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() =>
                                                    setTarget(produk)
                                                }
                                            >
                                                <Trash2 /> Hapus
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={produkList} />
            </div>

            <ConfirmDeleteDialog
                open={target !== null}
                description={`Produk "${target?.nama_produk ?? ''}" beserta foto dan sertifikatnya akan dihapus permanen.`}
                processing={deleting}
                onCancel={() => setTarget(null)}
                onConfirm={destroy}
            />
        </>
    );
}

ProdukIndex.layout = {
    breadcrumbs: [{ title: 'Kelola Produk', href: '/produk' }],
};
