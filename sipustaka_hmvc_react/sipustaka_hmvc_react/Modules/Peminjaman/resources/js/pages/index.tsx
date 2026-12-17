import { Head, usePage } from '@inertiajs/react';
import { FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import InputError from '@/components/input-error';
import NativeSelect from '@/components/native-select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HttpError, http } from '@/lib/http';

type Peminjaman = {
    id: number;
    user_id: number | null;
    buku_id: number | null;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: 'Dipinjam' | 'Dikembalikan';
    nama_bukti: string | null;
    bukti_url: string | null;
};

type BookOption = {
    id: number;
    judul: string;
    penulis: string;
    stok: number;
};

type MemberOption = {
    id: number;
    name: string;
    email: string;
};

type Props = {
    books: BookOption[];
    users: MemberOption[];
};

type FormValues = {
    user_id: string;
    buku_id: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: string;
};

type FieldErrors = Partial<Record<keyof FormValues | 'bukti', string>>;

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (): FormValues => ({
    user_id: '',
    buku_id: '',
    tanggal_pinjam: today(),
    tanggal_kembali: today(),
    status: 'Dipinjam',
});

const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

export default function PeminjamanIndex({ books, users }: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth.user.role === 'admin';
    const [items, setItems] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Peminjaman | null>(null);
    const [values, setValues] = useState<FormValues>(emptyForm());
    const [file, setFile] = useState<File | null>(null);
    const [fileKey, setFileKey] = useState(0); // reset <input type="file">
    const [errors, setErrors] = useState<FieldErrors>({});
    const [saving, setSaving] = useState(false);

    const [target, setTarget] = useState<Peminjaman | null>(null);
    const [deleting, setDeleting] = useState(false);

    /** READ (AJAX): ambil daftar peminjaman tanpa memuat ulang halaman. */
    const load = useCallback(async () => {
        try {
            const result = await http<{ data: Peminjaman[] }>(
                '/peminjaman/data',
            );
            setItems(result.data);
        } catch {
            toast.error('Gagal memuat data peminjaman.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    const openCreate = () => {
        setEditing(null);
        setValues({
            ...emptyForm(),
            user_id: isAdmin ? '' : String(auth.user.id),
        });
        setFile(null);
        setFileKey((key) => key + 1);
        setErrors({});
        setDialogOpen(true);
    };

    /** READ satu data (AJAX) untuk mengisi form ubah. */
    const openEdit = async (id: number) => {
        try {
            const { data } = await http<{ data: Peminjaman }>(
                `/peminjaman/${id}`,
            );
            setEditing(data);
            setValues({
                user_id: data.user_id ? String(data.user_id) : '',
                buku_id: data.buku_id ? String(data.buku_id) : '',
                tanggal_pinjam: data.tanggal_pinjam,
                tanggal_kembali: data.tanggal_kembali,
                status: data.status,
            });
            setFile(null);
            setFileKey((key) => key + 1);
            setErrors({});
            setDialogOpen(true);
        } catch {
            toast.error('Data peminjaman tidak dapat dibuka.');
        }
    };

    /** CREATE / UPDATE (AJAX) memakai FormData agar berkas ikut terkirim. */
    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const body = new FormData();
        body.append('buku_id', values.buku_id);
        body.append('tanggal_pinjam', values.tanggal_pinjam);
        body.append('tanggal_kembali', values.tanggal_kembali);

        if (isAdmin) {
            body.append('user_id', values.user_id);

            if (editing) {
                body.append('status', values.status);
            }
        }

        if (file) {
            body.append('bukti', file);
        }

        try {
            if (editing) {
                body.append('_method', 'PUT'); // method spoofing: PHP tidak membaca multipart pada PUT
                const result = await http<{ message: string }>(
                    `/peminjaman/${editing.id}`,
                    { method: 'POST', body },
                );
                toast.success(result.message);
            } else {
                const result = await http<{ message: string }>('/peminjaman', {
                    method: 'POST',
                    body,
                });
                toast.success(result.message);
            }

            setDialogOpen(false);
            await load();
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) {
                // Error validasi 422 -> tampil di bawah masing-masing input.
                const next: FieldErrors = {};

                Object.entries(error.errors).forEach(([field, messages]) => {
                    next[field as keyof FieldErrors] = messages[0];
                });
                setErrors(next);
            } else {
                toast.error('Data gagal disimpan. Silakan coba lagi.');
            }
        } finally {
            setSaving(false);
        }
    };

    /** DELETE (AJAX). */
    const destroy = async () => {
        if (!target) {
            return;
        }

        setDeleting(true);

        try {
            const result = await http<{ message: string }>(
                `/peminjaman/${target.id}`,
                { method: 'DELETE' },
            );
            toast.success(result.message);
            setTarget(null);
            await load();
        } catch {
            toast.error('Data gagal dihapus.');
        } finally {
            setDeleting(false);
        }
    };

    const setValue = (key: keyof FormValues, value: string) =>
        setValues((current) => ({ ...current, [key]: value }));

    return (
        <>
            <Head title="Peminjaman" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Peminjaman Buku
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin
                                ? 'Catat dan kelola peminjaman anggota.'
                                : 'Lihat dan kelola peminjaman akun Anda.'}
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus /> Tambah Peminjaman
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">
                                    {isAdmin ? 'Anggota' : 'Peminjam'}
                                </th>
                                <th className="px-4 py-3">Judul Buku</th>
                                <th className="px-4 py-3">Tgl Pinjam</th>
                                <th className="px-4 py-3">Tgl Kembali</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Bukti</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Memuat data…
                                    </td>
                                </tr>
                            )}
                            {!loading && items.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Belum ada data peminjaman.
                                    </td>
                                </tr>
                            )}
                            {items.map((item, index) => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3">{index + 1}</td>
                                    <td className="px-4 py-3 font-medium">
                                        {item.user_id === null
                                            ? 'Belum dipetakan'
                                            : item.nama_peminjam}
                                    </td>
                                    <td className="px-4 py-3">
                                        {item.judul_buku}
                                    </td>
                                    <td className="px-4 py-3">
                                        {formatDate(item.tanggal_pinjam)}
                                    </td>
                                    <td className="px-4 py-3">
                                        {formatDate(item.tanggal_kembali)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            variant={
                                                item.status === 'Dipinjam'
                                                    ? 'secondary'
                                                    : 'default'
                                            }
                                        >
                                            {item.status}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        {item.bukti_url ? (
                                            <a
                                                href={item.bukti_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
                                            >
                                                <FileText className="size-4" />
                                                Lihat bukti
                                            </a>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    void openEdit(item.id)
                                                }
                                            >
                                                <Pencil /> Ubah
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => setTarget(item)}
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
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Ubah Peminjaman' : 'Tambah Peminjaman'}
                        </DialogTitle>
                        <DialogDescription>
                            Lengkapi data peminjaman dan unggah bukti
                            peminjaman.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={(e) => void submit(e)}
                        className="grid gap-4"
                    >
                        {isAdmin ? (
                            <div className="grid gap-2">
                                <Label htmlFor="user_id">Anggota</Label>
                                <NativeSelect
                                    id="user_id"
                                    value={values.user_id}
                                    onChange={(e) =>
                                        setValue('user_id', e.target.value)
                                    }
                                    aria-invalid={!!errors.user_id}
                                >
                                    <option value="">Pilih anggota</option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name} ({user.email})
                                        </option>
                                    ))}
                                </NativeSelect>
                                <InputError message={errors.user_id} />
                            </div>
                        ) : (
                            <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                                Peminjam:{' '}
                                <span className="font-medium">
                                    {auth.user.name}
                                </span>
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="buku_id">Buku</Label>
                            <NativeSelect
                                id="buku_id"
                                value={values.buku_id}
                                onChange={(e) =>
                                    setValue('buku_id', e.target.value)
                                }
                                aria-invalid={!!errors.buku_id}
                            >
                                <option value="">Pilih buku</option>
                                {books.map((book) => {
                                    const currentActiveBook =
                                        editing?.buku_id === book.id &&
                                        editing.status === 'Dipinjam';

                                    return (
                                        <option
                                            key={book.id}
                                            value={book.id}
                                            disabled={
                                                book.stok < 1 &&
                                                !currentActiveBook
                                            }
                                        >
                                            {book.judul} — {book.penulis} (
                                            tersedia: {book.stok})
                                        </option>
                                    );
                                })}
                            </NativeSelect>
                            <InputError message={errors.buku_id} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_pinjam">
                                    Tanggal pinjam
                                </Label>
                                <Input
                                    id="tanggal_pinjam"
                                    type="date"
                                    value={values.tanggal_pinjam}
                                    onChange={(e) =>
                                        setValue(
                                            'tanggal_pinjam',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.tanggal_pinjam}
                                />
                                <InputError message={errors.tanggal_pinjam} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_kembali">
                                    Tanggal kembali
                                </Label>
                                <Input
                                    id="tanggal_kembali"
                                    type="date"
                                    value={values.tanggal_kembali}
                                    onChange={(e) =>
                                        setValue(
                                            'tanggal_kembali',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.tanggal_kembali}
                                />
                                <InputError message={errors.tanggal_kembali} />
                            </div>
                        </div>

                        {isAdmin && editing && (
                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <NativeSelect
                                    id="status"
                                    value={values.status}
                                    onChange={(e) =>
                                        setValue('status', e.target.value)
                                    }
                                    aria-invalid={!!errors.status}
                                >
                                    <option value="Dipinjam">Dipinjam</option>
                                    <option value="Dikembalikan">
                                        Dikembalikan
                                    </option>
                                </NativeSelect>
                                <InputError message={errors.status} />
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="bukti">
                                Bukti peminjaman (jpg, png, pdf — maks. 2 MB)
                            </Label>
                            <Input
                                key={fileKey}
                                id="bukti"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) =>
                                    setFile(e.target.files?.[0] ?? null)
                                }
                                aria-invalid={!!errors.bukti}
                            />
                            {editing?.bukti_url && (
                                <p className="text-sm text-muted-foreground">
                                    Berkas saat ini:{' '}
                                    <a
                                        href={editing.bukti_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-primary underline underline-offset-4"
                                    >
                                        {editing.nama_bukti ?? 'lihat berkas'}
                                    </a>
                                    . Pilih berkas baru untuk menggantinya.
                                </p>
                            )}
                            <InputError message={errors.bukti} />
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving ? 'Menyimpan…' : 'Simpan'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={target !== null}
                description={`Peminjaman oleh "${target?.nama_peminjam ?? ''}" beserta berkas buktinya akan dihapus permanen.`}
                processing={deleting}
                onCancel={() => setTarget(null)}
                onConfirm={() => void destroy()}
            />
        </>
    );
}

PeminjamanIndex.layout = {
    breadcrumbs: [{ title: 'Peminjaman', href: '/peminjaman' }],
};
