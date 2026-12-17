import { Head } from '@inertiajs/react';
import ProdukForm from '../components/produk-form';
import type { Kategori, Produk } from '../types';

export default function ProdukEdit({
    produk,
    kategoriList,
}: {
    produk: Produk;
    kategoriList: Kategori[];
}) {
    return (
        <>
            <Head title="Ubah Produk" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Ubah Produk</h1>
                <ProdukForm produk={produk} kategoriList={kategoriList} />
            </div>
        </>
    );
}

ProdukEdit.layout = {
    breadcrumbs: [
        { title: 'Kelola Produk', href: '/produk' },
        { title: 'Ubah', href: '#' },
    ],
};
