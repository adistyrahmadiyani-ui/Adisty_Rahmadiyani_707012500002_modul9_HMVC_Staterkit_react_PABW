import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpen,
    ClipboardList,
    LibraryBig,
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
    const { auth, menus } = usePage().props;
    const isAdmin = auth.user.role === 'admin';

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 bg-sky-50/50 p-4 md:p-8">
                <section className="relative overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-100 via-sky-50 to-amber-50 p-6 shadow-sm md:p-8">
                    <div
                        aria-hidden="true"
                        className="absolute -top-12 -right-10 size-44 rounded-full bg-amber-200/50 blur-3xl"
                    />
                    <div className="relative">
                        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                            Halo, {auth.user.name}
                        </h1>
                        <p className="mt-2 flex flex-wrap items-center gap-2 text-muted-foreground">
                            Anda masuk sebagai
                            <Badge variant={isAdmin ? 'default' : 'secondary'}>
                                {isAdmin ? 'Admin (Petugas)' : 'User (Anggota)'}
                            </Badge>
                        </p>
                    </div>
                </section>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {menus
                        .filter((menu) => menu.href !== '/dashboard')
                        .map((menu) => {
                            const Icon =
                                menu.href === '/buku'
                                    ? BookOpen
                                    : menu.href === '/peminjaman'
                                      ? ClipboardList
                                      : LibraryBig;

                            return (
                                <Link
                                    key={menu.href}
                                    href={menu.href}
                                    className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <Card className="group h-full border-sky-100 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50/70 hover:shadow-md">
                                        <CardHeader>
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="flex size-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                                                    <Icon
                                                        aria-hidden="true"
                                                        className="size-5"
                                                    />
                                                </span>
                                                <span className="flex size-8 items-center justify-center rounded-full bg-amber-100 text-amber-800 transition-colors group-hover:bg-amber-200">
                                                    <ArrowUpRight
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                </span>
                                            </div>
                                            <CardTitle className="text-foreground">
                                                {menu.title}
                                            </CardTitle>
                                            <CardDescription>
                                                Buka menu{' '}
                                                {menu.title.toLowerCase()}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="text-sm text-muted-foreground">
                                            <span className="font-medium text-sky-700">
                                                {menu.href}
                                            </span>
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
