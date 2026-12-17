import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import NativeSelect from '@/components/native-select';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Paginated } from '@/types';
import type { ManagedUser, RoleOption } from '../types';

type Props = {
    users: Paginated<ManagedUser>;
    filters: { search: string; role: string };
    roles: RoleOption[];
    currentUserId: number;
};

export default function UserIndex({
    users,
    filters,
    roles,
    currentUserId,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [role, setRole] = useState(filters.role ?? '');
    const [target, setTarget] = useState<ManagedUser | null>(null);
    const [deleting, setDeleting] = useState(false);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/admin/users',
            { search: search || undefined, role: role || undefined },
            { preserveState: true, replace: true },
        );
    };

    const destroy = () => {
        if (!target) {
            return;
        }

        router.delete(`/admin/users/${target.id}`, {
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
            <Head title="Kelola User" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Kelola User</h1>
                        <p className="text-sm text-muted-foreground">
                            Tambah, ubah (termasuk role), dan hapus akun
                            pengguna.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/users/create">
                            <Plus /> Tambah User
                        </Link>
                    </Button>
                </div>

                <form onSubmit={submitSearch} className="flex flex-wrap gap-2">
                    <Input
                        className="max-w-xs"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email…"
                    />
                    <NativeSelect
                        className="w-48"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <option value="">Semua role</option>
                        {roles.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </NativeSelect>
                    <Button type="submit" variant="secondary">
                        <Search /> Cari
                    </Button>
                </form>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Tidak ada user yang ditemukan.
                                    </td>
                                </tr>
                            )}
                            {users.data.map((user, index) => {
                                const isSelf = user.id === currentUserId;

                                return (
                                    <tr key={user.id} className="border-t">
                                        <td className="px-4 py-3">
                                            {(users.from ?? 1) + index}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            {user.name}
                                            {isSelf && (
                                                <span className="ml-2 text-xs text-muted-foreground">
                                                    (Anda)
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {user.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant={
                                                    user.role === 'admin'
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {user.role}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={`/admin/users/${user.id}/edit`}
                                                    >
                                                        <Pencil /> Ubah
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    disabled={isSelf}
                                                    title={
                                                        isSelf
                                                            ? 'Anda tidak dapat menghapus akun sendiri'
                                                            : undefined
                                                    }
                                                    onClick={() =>
                                                        setTarget(user)
                                                    }
                                                >
                                                    <Trash2 /> Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={users} />
            </div>

            <ConfirmDeleteDialog
                open={target !== null}
                description={`Akun "${target?.name ?? ''}" akan dihapus permanen.`}
                processing={deleting}
                onCancel={() => setTarget(null)}
                onConfirm={destroy}
            />
        </>
    );
}

UserIndex.layout = {
    breadcrumbs: [{ title: 'Kelola User', href: '/admin/users' }],
};
