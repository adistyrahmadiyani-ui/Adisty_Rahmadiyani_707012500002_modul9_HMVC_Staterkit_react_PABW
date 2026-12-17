import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Profil = {
    name: string;
    email: string;
    role_label: string;
    bergabung: string;
};

export default function ProfilIndex({ profil }: { profil: Profil }) {
    return (
        <>
            <Head title="Profil" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>Profil Pengguna</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 text-sm">
                        <dl className="grid grid-cols-[8rem_1fr] gap-y-3">
                            <dt className="text-muted-foreground">Nama</dt>
                            <dd>{profil.name}</dd>
                            <dt className="text-muted-foreground">Email</dt>
                            <dd>{profil.email}</dd>
                            <dt className="text-muted-foreground">Peran</dt>
                            <dd>
                                <Badge>{profil.role_label}</Badge>
                            </dd>
                            <dt className="text-muted-foreground">
                                Akun dibuat
                            </dt>
                            <dd>{profil.bergabung}</dd>
                        </dl>
                        <div>
                            <Button asChild variant="outline">
                                <Link href="/settings/profile">
                                    Ubah profil &amp; password
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

ProfilIndex.layout = {
    breadcrumbs: [{ title: 'Profil', href: '/profil' }],
};
