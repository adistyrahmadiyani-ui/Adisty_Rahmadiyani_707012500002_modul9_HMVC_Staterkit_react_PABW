import { Head } from '@inertiajs/react';
import UserForm from '../components/user-form';
import type { RoleOption } from '../types';

export default function UserCreate({ roles }: { roles: RoleOption[] }) {
    return (
        <>
            <Head title="Tambah User" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Tambah User</h1>
                <UserForm roles={roles} />
            </div>
        </>
    );
}

UserCreate.layout = {
    breadcrumbs: [
        { title: 'Kelola User', href: '/admin/users' },
        { title: 'Tambah', href: '/admin/users/create' },
    ],
};
