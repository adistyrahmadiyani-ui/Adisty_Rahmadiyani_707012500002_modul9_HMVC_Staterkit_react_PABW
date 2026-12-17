import { Head } from '@inertiajs/react';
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
import { formatDate, rupiah } from '@/lib/format';
import { HttpError, http } from '@/lib/http';

type ProdukOption = {
    id: number;
    nama_produk: string;
    harga: number | string;
    stok: number;
};

type Pesanan = {
    id: number;
    nama_pembeli: string;
    produk_id: number;
    jumlah: number;
    total_harga: number;
    alamat_pengiriman: string;
    tanggal_pesan: string;
    status: string;
    nama_bukti: string | null;
    bukti_url: string | null;
    produk?: { id: number; nama_produk: string };
};

type FormValues = {
    nama_pembeli: string;
    produk_id: string;
    jumlah: string;
    alamat_pengiriman: string;
    tanggal_pesan: string;
    status: string;
};

type FieldErrors = Partial<
    Record<keyof FormValues | 'bukti_pembayaran', string>
>;

const STATUS = ['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan'];

const statusVariant = (status: string) =>
    status === 'Selesai'
        ? 'default'
        : status === 'Dibatalkan'
          ? 'destructive'
          : 'secondary';

export default function PesananIndex({
    produkOptions,
    isAdmin,
    defaultNama,
}: {
    produkOptions: ProdukOption[];
    isAdmin: boolean;
    defaultNama: string;
}) {
    const emptyForm = useCallback(
        (): FormValues => ({
            nama_pembeli: defaultNama,
            produk_id: '',
            jumlah: '1',
            alamat_pengiriman: '',
            tanggal_pesan: new Date().toISOString().slice(0, 10),
            status: 'Menunggu',
        }),
        [defaultNama],
    );

    const [items, setItems] = useState<Pesanan[]>([]);
    const [loading, setLoading] = useState(true);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Pesanan | null>(null);
    const [values, setValues] = useState<FormValues>(emptyForm());
    const [file, setFile] = useState<File | null>(null);
    const [fileKey, setFileKey] = useState(0);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [saving, setSaving] = useState(false);

    const [target, setTarget] = useState<Pesanan | null>(null);
    const [deleting, setDeleting] = useState(false);

    /** READ (AJAX): ambil daftar pesanan tanpa memuat ulang halaman. */
    const load = useCallback(async () => {
        try {
            const result = await http<{ data: Pesanan[] }>('/pesanan/data');
            setItems(result.data);
        } catch {
            toast.error('Gagal memuat data pesanan.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    const openCreate = () => {
        setEditing(null);
        setValues(emptyForm());
        setFile(null);
        setFileKey((key) => key + 1);
        setErrors({});
        setDialogOpen(true);
    };

    /** READ satu data (AJAX) untuk mengisi form ubah. */
    const openEdit = async (id: number) => {
        try {
            const { data } = await http<{ data: Pesanan }>(`/pesanan/${id}`);
            setEditing(data);
            setValues({
                nama_pembeli: data.nama_pembeli,
                produk_id: String(data.produk_id),
                jumlah: String(data.jumlah),
                alamat_pengiriman: data.alamat_pengiriman,
                tanggal_pesan: data.tanggal_pesan,
                status: data.status,
            });
            setFile(null);
            setFileKey((key) => key + 1);
            setErrors({});
            setDialogOpen(true);
        } catch {
            toast.error('Data pesanan tidak dapat dibuka.');
        }
    };

    /** CREATE / UPDATE (AJAX) memakai FormData agar berkas ikut terkirim. */
    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const body = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            if (key !== 'status' || isAdmin) {
                body.append(key, value);
            }
        });

        if (file) {
            body.append('bukti_pembayaran', file);
        }

        try {
            let result: { message: string };

            if (editing) {
                body.append('_method', 'PUT'); // method spoofing untuk multipart
                result = await http(`/pesanan/${editing.id}`, {
                    method: 'POST',
                    body,
                });
            } else {
                result = await http('/pesanan', { method: 'POST', body });
            }

            toast.success(result.message);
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
            } else if (error instanceof HttpError && error.status === 403) {
                toast.error(error.message);
                setDialogOpen(false);
                await load();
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
                `/pesanan/${target.id}`,
                {
                    method: 'DELETE',
                },
            );
            toast.success(result.message);
            setTarget(null);
            await load();
        } catch (error) {
            toast.error(
                error instanceof HttpError
                    ? error.message
                    : 'Data gagal dihapus.',
            );
            setTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    const setValue = (key: keyof FormValues, value: string) =>
        setValues((current) => ({ ...current, [key]: value }));

    const selectedProduk = produkOptions.find(
        (produk) => String(produk.id) === values.produk_id,
    );
    const estimasi = selectedProduk
        ? Number(selectedProduk.harga) * (Number(values.jumlah) || 0)
        : 0;

    // Pembeli hanya dapat mengubah/menghapus pesanan berstatus "Menunggu".
    const bolehUbah = (item: Pesanan) => isAdmin || item.status === 'Menunggu';

    return (
        <>
            <Head title="Pesanan" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            {isAdmin ? 'Kelola Pesanan' : 'Pesanan Saya'}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Seluruh operasi pada halaman ini memakai AJAX
                            (fetch) tanpa berpindah halaman.
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus /> Tambah Pesanan
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">Pembeli</th>
                                <th className="px-4 py-3">Produk</th>
                                <th className="px-4 py-3">Jumlah</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3">Tgl Pesan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Bukti Bayar</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Memuat data…
                                    </td>
                                </tr>
                            )}
                            {!loading && items.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Belum ada pesanan.
                                    </td>
                                </tr>
                            )}
                            {items.map((item, index) => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3">{index + 1}</td>
                                    <td className="px-4 py-3 font-medium">
                                        {item.nama_pembeli}
                                    </td>
                                    <td className="px-4 py-3">
                                        {item.produk?.nama_produk ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">{item.jumlah}</td>
                                    <td className="px-4 py-3">
                                        {rupiah(item.total_harga)}
                                    </td>
                                    <td className="px-4 py-3">
                                        {formatDate(item.tanggal_pesan)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            variant={statusVariant(item.status)}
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
                                                disabled={!bolehUbah(item)}
                                                onClick={() =>
                                                    void openEdit(item.id)
                                                }
                                            >
                                                <Pencil /> Ubah
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                disabled={!bolehUbah(item)}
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
                            {editing ? 'Ubah Pesanan' : 'Tambah Pesanan'}
                        </DialogTitle>
                        <DialogDescription>
                            Pilih produk, isi jumlah, lalu unggah bukti
                            pembayaran.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={(e) => void submit(e)}
                        className="grid gap-4"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="nama_pembeli">Nama pembeli</Label>
                            <Input
                                id="nama_pembeli"
                                value={values.nama_pembeli}
                                onChange={(e) =>
                                    setValue('nama_pembeli', e.target.value)
                                }
                                aria-invalid={!!errors.nama_pembeli}
                            />
                            <InputError message={errors.nama_pembeli} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="produk_id">Produk</Label>
                            <NativeSelect
                                id="produk_id"
                                value={values.produk_id}
                                onChange={(e) =>
                                    setValue('produk_id', e.target.value)
                                }
                                aria-invalid={!!errors.produk_id}
                            >
                                <option value="">— Pilih produk —</option>
                                {produkOptions.map((produk) => (
                                    <option key={produk.id} value={produk.id}>
                                        {produk.nama_produk} —{' '}
                                        {rupiah(produk.harga)} (stok{' '}
                                        {produk.stok})
                                    </option>
                                ))}
                            </NativeSelect>
                            <InputError message={errors.produk_id} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="jumlah">Jumlah</Label>
                                <Input
                                    id="jumlah"
                                    type="number"
                                    min={1}
                                    value={values.jumlah}
                                    onChange={(e) =>
                                        setValue('jumlah', e.target.value)
                                    }
                                    aria-invalid={!!errors.jumlah}
                                />
                                <InputError message={errors.jumlah} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_pesan">
                                    Tanggal pesan
                                </Label>
                                <Input
                                    id="tanggal_pesan"
                                    type="date"
                                    value={values.tanggal_pesan}
                                    onChange={(e) =>
                                        setValue(
                                            'tanggal_pesan',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.tanggal_pesan}
                                />
                                <InputError message={errors.tanggal_pesan} />
                            </div>
                        </div>

                        {selectedProduk && (
                            <p className="text-sm text-muted-foreground">
                                Perkiraan total:{' '}
                                <strong>{rupiah(estimasi)}</strong>
                            </p>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="alamat_pengiriman">
                                Alamat pengiriman
                            </Label>
                            <textarea
                                id="alamat_pengiriman"
                                rows={3}
                                value={values.alamat_pengiriman}
                                onChange={(e) =>
                                    setValue(
                                        'alamat_pengiriman',
                                        e.target.value,
                                    )
                                }
                                aria-invalid={!!errors.alamat_pengiriman}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
                            />
                            <InputError message={errors.alamat_pengiriman} />
                        </div>

                        {isAdmin && (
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
                                    {STATUS.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </NativeSelect>
                                <InputError message={errors.status} />
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="bukti_pembayaran">
                                Bukti pembayaran (jpg, png, pdf — maks. 2 MB)
                            </Label>
                            <Input
                                key={fileKey}
                                id="bukti_pembayaran"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) =>
                                    setFile(e.target.files?.[0] ?? null)
                                }
                                aria-invalid={!!errors.bukti_pembayaran}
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
                            <InputError message={errors.bukti_pembayaran} />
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
                description={`Pesanan atas nama "${target?.nama_pembeli ?? ''}" beserta bukti pembayarannya akan dihapus permanen.`}
                processing={deleting}
                onCancel={() => setTarget(null)}
                onConfirm={() => void destroy()}
            />
        </>
    );
}

PesananIndex.layout = {
    breadcrumbs: [{ title: 'Pesanan', href: '/pesanan' }],
};
