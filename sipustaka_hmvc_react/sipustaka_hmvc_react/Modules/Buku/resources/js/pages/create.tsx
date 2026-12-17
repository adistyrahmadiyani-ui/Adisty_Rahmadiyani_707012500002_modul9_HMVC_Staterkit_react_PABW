import { Head } from '@inertiajs/react';
import BukuForm from '../components/buku-form';

export default function BukuCreate() {
    return (
        <>
            <Head title="Tambah Buku" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Tambah Buku</h1>
                <BukuForm />
            </div>
        </>
    );
}

BukuCreate.layout = {
    breadcrumbs: [
        { title: 'Buku', href: '/buku' },
        { title: 'Tambah', href: '/buku/create' },
    ],
};
