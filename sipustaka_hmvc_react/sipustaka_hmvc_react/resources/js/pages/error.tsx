import { Head, Link } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Halaman error 403 / 404 (dirender dari bootstrap/app.php). */
export default function ErrorPage({
    status,
    message,
}: {
    status: number;
    message?: string;
}) {
    const title = status === 403 ? 'Akses ditolak' : 'Halaman tidak ditemukan';
    const description =
        status === 403
            ? message || 'Anda tidak memiliki hak akses ke halaman ini.'
            : 'Halaman yang Anda cari tidak tersedia.';

    return (
        <>
            <Head title={`${status} - ${title}`} />
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <ShieldAlert className="size-14 text-destructive" />
                <p className="text-6xl font-bold tracking-tight">{status}</p>
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="max-w-md text-muted-foreground">{description}</p>
                <Button asChild>
                    <Link href="/dashboard">Kembali ke Dashboard</Link>
                </Button>
            </div>
        </>
    );
}
