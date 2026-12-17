import { Head, Link } from '@inertiajs/react';
import { FileText, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { rupiah } from '@/lib/format';
import type { Produk } from '../types';

export default function ProdukShow({ produk }: { produk: Produk }) {
    return (
        <>
            <Head title={produk.nama_produk} />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold">
                        {produk.nama_produk}
                    </h1>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/produk">Kembali</Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/produk/${produk.id}/edit`}>
                                <Pencil /> Ubah
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {produk.foto_url ? (
                        <img
                            src={produk.foto_url}
                            alt={produk.nama_produk}
                            className="max-h-96 w-full rounded-lg border object-cover"
                        />
                    ) : (
                        <div className="flex h-64 items-center justify-center rounded-lg border text-muted-foreground">
                            Belum ada foto
                        </div>
                    )}

                    <dl className="grid content-start gap-3 text-sm">
                        <div>
                            <dt className="text-muted-foreground">Kategori</dt>
                            <dd>
                                <Badge variant="secondary">
                                    {produk.kategori?.nama_kategori ?? '—'}
                                </Badge>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Harga</dt>
                            <dd className="text-lg font-semibold">
                                {rupiah(produk.harga)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Stok</dt>
                            <dd>{produk.stok}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Lokasi / petani
                            </dt>
                            <dd>{produk.lokasi_petani}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Deskripsi</dt>
                            <dd>{produk.deskripsi || '—'}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Sertifikat
                            </dt>
                            <dd>
                                {produk.sertifikat_url ? (
                                    <a
                                        href={produk.sertifikat_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
                                    >
                                        <FileText className="size-4" /> Buka
                                        sertifikat (PDF)
                                    </a>
                                ) : (
                                    'Tidak ada'
                                )}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </>
    );
}

ProdukShow.layout = {
    breadcrumbs: [
        { title: 'Kelola Produk', href: '/produk' },
        { title: 'Detail', href: '#' },
    ],
};
