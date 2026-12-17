import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import NativeSelect from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ManagedUser, RoleOption } from '../types';

export default function UserForm({
    user,
    roles,
    isSelf = false,
}: {
    user?: ManagedUser;
    roles: RoleOption[];
    isSelf?: boolean;
}) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'user',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (user) {
            form.put(`/admin/users/${user.id}`);
        } else {
            form.post('/admin/users');
        }
    };

    return (
        <form onSubmit={submit} className="grid max-w-2xl gap-5">
            <div className="grid gap-2">
                <Label htmlFor="name">Nama</Label>
                <Input
                    id="name"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    aria-invalid={!!form.errors.name}
                />
                <InputError message={form.errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                    aria-invalid={!!form.errors.email}
                />
                <InputError message={form.errors.email} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <NativeSelect
                    id="role"
                    value={form.data.role}
                    onChange={(e) => form.setData('role', e.target.value)}
                    aria-invalid={!!form.errors.role}
                >
                    {roles.map((role) => (
                        <option
                            key={role.value}
                            value={role.value}
                            // Akun sendiri tidak boleh diturunkan dari admin.
                            disabled={isSelf && role.value !== 'admin'}
                        >
                            {role.label}
                        </option>
                    ))}
                </NativeSelect>
                {isSelf && (
                    <p className="text-sm text-muted-foreground">
                        Ini akun Anda sendiri, role tidak dapat diturunkan.
                    </p>
                )}
                <InputError message={form.errors.role} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="password">
                        Password{user ? ' (kosongkan jika tidak diganti)' : ''}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        aria-invalid={!!form.errors.password}
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Konfirmasi password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password_confirmation}
                        onChange={(e) =>
                            form.setData(
                                'password_confirmation',
                                e.target.value,
                            )
                        }
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>
            </div>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/admin/users">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
