import { Head } from '@inertiajs/react';
import ProdukForm from '../components/produk-form';
import type { Kategori } from '../types';

export default function ProdukCreate({
    kategoriList,
}: {
    kategoriList: Kategori[];
}) {
    return (
        <>
            <Head title="Tambah Produk" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Tambah Produk</h1>
                <ProdukForm kategoriList={kategoriList} />
            </div>
        </>
    );
}

ProdukCreate.layout = {
    breadcrumbs: [
        { title: 'Kelola Produk', href: '/produk' },
        { title: 'Tambah', href: '/produk/create' },
    ],
};
