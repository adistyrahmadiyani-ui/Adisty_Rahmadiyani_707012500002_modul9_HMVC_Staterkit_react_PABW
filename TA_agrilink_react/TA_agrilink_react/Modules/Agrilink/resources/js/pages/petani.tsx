import { Head } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Petani = { lokasi_petani: string; jumlah_produk: number };

export default function AgrilinkPetani({
    petaniList,
}: {
    petaniList: Petani[];
}) {
    return (
        <>
            <Head title="Daftar Petani" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">Daftar Petani</h1>
                    <p className="text-sm text-muted-foreground">
                        Lokasi petani mitra beserta jumlah produknya.
                    </p>
                </div>

                {petaniList.length === 0 && (
                    <p className="text-muted-foreground">
                        Belum ada data petani.
                    </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {petaniList.map((petani) => (
                        <Card key={petani.lokasi_petani}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <MapPin className="size-4" />{' '}
                                    {petani.lokasi_petani}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                {petani.jumlah_produk} produk tersedia
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}

AgrilinkPetani.layout = {
    breadcrumbs: [
        { title: 'Katalog', href: '/agrilink' },
        { title: 'Daftar Petani', href: '/agrilink/petani' },
    ],
};
