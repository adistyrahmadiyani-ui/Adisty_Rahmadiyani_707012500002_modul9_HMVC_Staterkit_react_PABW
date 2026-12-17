import { Head } from '@inertiajs/react';
import UserForm from '../components/user-form';
import type { ManagedUser, RoleOption } from '../types';

export default function UserEdit({
    user,
    roles,
    isSelf,
}: {
    user: ManagedUser;
    roles: RoleOption[];
    isSelf: boolean;
}) {
    return (
        <>
            <Head title="Ubah User" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <h1 className="text-2xl font-semibold">Ubah User</h1>
                <UserForm user={user} roles={roles} isSelf={isSelf} />
            </div>
        </>
    );
}

UserEdit.layout = {
    breadcrumbs: [
        { title: 'Kelola User', href: '/admin/users' },
        { title: 'Ubah', href: '#' },
    ],
};
