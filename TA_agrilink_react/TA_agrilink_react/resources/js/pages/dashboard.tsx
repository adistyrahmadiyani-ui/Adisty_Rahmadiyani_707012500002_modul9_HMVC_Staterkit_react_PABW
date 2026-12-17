import { Head, Link, usePage } from '@inertiajs/react';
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
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Halo, {auth.user.name}
                    </h1>
                    <p className="mt-1 flex items-center gap-2 text-muted-foreground">
                        Anda masuk sebagai
                        <Badge variant={isAdmin ? 'default' : 'secondary'}>
                            {isAdmin ? 'Admin (Pengelola Agrilink)' : 'Pembeli'}
                        </Badge>
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {menus
                        .filter((menu) => menu.href !== '/dashboard')
                        .map((menu) => (
                            <Link key={menu.href} href={menu.href}>
                                <Card className="h-full transition hover:bg-accent">
                                    <CardHeader>
                                        <CardTitle>{menu.title}</CardTitle>
                                        <CardDescription>
                                            Buka menu {menu.title.toLowerCase()}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="text-sm text-muted-foreground">
                                        {menu.href}
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
