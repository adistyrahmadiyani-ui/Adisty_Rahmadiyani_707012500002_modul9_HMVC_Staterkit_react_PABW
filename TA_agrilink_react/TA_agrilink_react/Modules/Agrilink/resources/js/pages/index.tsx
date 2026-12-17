import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowDown, ArrowRight, MapPin, Search, Sprout } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import PublicLayout from '@/layouts/public-layout';
import { rupiah } from '@/lib/format';
import type { Paginated } from '@/types';

type Produk = {
    id: number;
    nama_produk: string;
    harga: number | string;
    stok: number;
    lokasi_petani: string;
    foto_url: string | null;
    kategori?: { nama_kategori: string };
};

export default function AgrilinkIndex({
    produkList,
    filters,
}: {
    produkList: Paginated<Produk>;
    filters: { search: string };
}) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search ?? '');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/agrilink',
            { search: search || undefined },
            { preserveState: true, replace: true },
        );
    };

    return (
        <PublicLayout>
            <Head title="Katalog Hasil Tani" />
            <div className="grid gap-12">
                <section className="relative isolate overflow-hidden rounded-[2rem] bg-primary px-6 py-8 text-primary-foreground shadow-xl shadow-primary/10 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
                    <div className="pointer-events-none absolute -right-20 -top-32 -z-10 size-96 rounded-full bg-white/5 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-48 left-1/3 -z-10 size-96 rounded-full bg-lime-200/10 blur-3xl" />
                    <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
                        <div className="max-w-xl">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90">
                                <Sprout className="size-4" />
                                Dari bumi Indramayu
                            </div>
                            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                                Panen segar,
                                <span className="mt-1 block text-lime-200">
                                    langsung dari petani.
                                </span>
                            </h1>
                            <p className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">
                                Temukan hasil tani pilihan dan dukung petani
                                lokal lewat pasar yang lebih dekat dan
                                terpercaya.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button
                                    asChild
                                    size="lg"
                                    className="rounded-full bg-lime-200 px-6 text-green-950 shadow-md hover:bg-lime-100"
                                >
                                    <a href="#katalog">
                                        Jelajahi hasil tani
                                        <ArrowDown />
                                    </a>
                                </Button>
                                {!auth?.user && (
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="ghost"
                                        className="rounded-full px-6 text-white hover:bg-white/10 hover:text-white"
                                    >
                                        <Link href="/register">
                                            Bergabung dengan kami
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                )}
                            </div>
                            <div className="mt-9 flex items-center gap-3 border-t border-white/15 pt-5 text-sm text-white/70">
                                <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                                    <Sprout className="size-4 text-lime-200" />
                                </span>
                                <span>
                                    Mendukung hasil bumi dan petani lokal
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-5 items-center gap-3 sm:gap-4">
                            <div className="col-span-3 overflow-hidden rounded-[1.5rem] border border-white/20 shadow-2xl shadow-black/20">
                                <img
                                    src="/images/agrilink-ladang.svg"
                                    alt="Ilustrasi hamparan sawah hijau di pagi hari"
                                    className="h-52 w-full object-cover sm:h-72 lg:h-80"
                                />
                            </div>
                            <div className="col-span-2 mt-12 overflow-hidden rounded-[1.5rem] border border-white/20 shadow-2xl shadow-black/20 sm:mt-16">
                                <img
                                    src="/images/agrilink-panen.svg"
                                    alt="Ilustrasi keranjang berisi hasil panen segar"
                                    className="h-40 w-full object-cover sm:h-56 lg:h-64"
                                />
                            </div>
                            <div className="col-span-3 -mt-2 flex items-center gap-2 pl-1 text-xs font-medium text-white/70 sm:text-sm">
                                <span className="size-2 rounded-full bg-lime-300" />
                                Tumbuh bersama pertanian Indonesia
                            </div>
                        </div>
                    </div>
                </section>

                <section id="katalog" className="scroll-mt-24">
                    <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="mb-2 text-sm font-semibold tracking-[0.16em] text-primary uppercase">
                                Pilihan dari kebun
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Katalog hasil tani
                            </h2>
                            <p className="mt-2 text-muted-foreground">
                                Langsung dari petani Indramayu ke meja Anda.
                            </p>
                        </div>
                        <form
                            onSubmit={submitSearch}
                            className="flex w-full gap-2 rounded-2xl border border-border/80 bg-card p-2 shadow-sm md:max-w-md"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
                                <Search className="size-4 shrink-0 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari produk atau lokasi petani…"
                                    className="border-0 bg-transparent shadow-none focus-visible:ring-0"
                                />
                            </div>
                            <Button
                                type="submit"
                                className="rounded-xl px-5"
                            >
                                Cari
                            </Button>
                        </form>
                    </div>

                    {produkList.data.length === 0 && (
                        <div className="rounded-3xl border border-dashed border-border bg-card/70 px-6 py-14 text-center">
                            <Sprout className="mx-auto mb-3 size-8 text-primary" />
                            <p className="font-medium">
                                Belum ada hasil tani yang sesuai.
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Coba kata kunci atau lokasi yang berbeda.
                            </p>
                        </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {produkList.data.map((produk) => (
                            <Card
                                key={produk.id}
                                className="group overflow-hidden rounded-3xl border-border/70 bg-card pt-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
                            >
                                {produk.foto_url ? (
                                    <img
                                        src={produk.foto_url}
                                        alt={produk.nama_produk}
                                        className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                ) : (
                                    <div className="flex h-52 items-center justify-center bg-secondary text-sm text-muted-foreground">
                                        Foto tidak tersedia
                                    </div>
                                )}
                                <CardHeader className="gap-3 px-5 pt-5">
                                    <CardTitle className="text-lg">
                                        {produk.nama_produk}
                                    </CardTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {produk.kategori && (
                                            <Badge variant="secondary">
                                                {produk.kategori.nama_kategori}
                                            </Badge>
                                        )}
                                        <Badge
                                            variant={
                                                produk.stok > 0
                                                    ? 'default'
                                                    : 'destructive'
                                            }
                                            className={
                                                produk.stok > 0
                                                    ? 'border-green-200 bg-green-100 text-green-800 hover:bg-green-100 dark:border-green-900 dark:bg-green-950 dark:text-green-200'
                                                    : undefined
                                            }
                                        >
                                            {produk.stok > 0
                                                ? `Stok ${produk.stok}`
                                                : 'Habis'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="grid gap-2 px-5">
                                    <p className="text-xl font-bold text-primary">
                                        {rupiah(produk.harga)}
                                    </p>
                                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <MapPin className="size-4 shrink-0 text-primary" />{' '}
                                        {produk.lokasi_petani}
                                    </p>
                                </CardContent>
                                <CardFooter className="px-5 pb-5">
                                    <Button
                                        asChild
                                        className="w-full rounded-xl"
                                        disabled={produk.stok === 0}
                                    >
                                        <Link
                                            href={
                                                auth?.user
                                                    ? '/pesanan'
                                                    : '/login'
                                            }
                                        >
                                            {auth?.user
                                                ? 'Pesan Sekarang'
                                                : 'Login untuk Memesan'}
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>

                    <Pagination paginator={produkList} />
                </section>
            </div>
        </PublicLayout>
    );
}
