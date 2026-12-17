import { Head } from '@inertiajs/react';
import BukuForm from '../components/buku-form';
import type { Buku } from '../types';

export default function BukuEdit({ buku }: { buku: Buku }) {
    return (
        <>
            <Head title="Ubah Buku" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Ubah Buku</h1>
                <BukuForm buku={buku} />
            </div>
        </>
    );
}

BukuEdit.layout = {
    breadcrumbs: [
        { title: 'Buku', href: '/buku' },
        { title: 'Ubah', href: '#' },
    ],
};
