import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';

/** Layout halaman publik (tanpa sidebar): dapat dibuka tamu maupun pengguna login. */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, name } = usePage().props;

    return (
        <div className="min-h-screen bg-background">
            <header className="sticky top-0 z-30 border-b border-white/10 bg-primary text-primary-foreground shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link
                        href="/agrilink"
                        className="flex items-center gap-3 text-lg font-semibold tracking-tight"
                    >
                        <span className="flex size-10 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                            <AppLogoIcon className="size-7" />
                        </span>
                        <span>{name}</span>
                    </Link>
                    <nav className="flex items-center gap-2">
                        {auth?.user ? (
                            <Button
                                asChild
                                variant="secondary"
                                size="sm"
                                className="rounded-full px-5"
                            >
                                <Link href="/dashboard">Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="rounded-full px-5 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                                >
                                    <Link href="/login">Login</Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="secondary"
                                    size="sm"
                                    className="rounded-full px-5"
                                >
                                    <Link href="/register">Register</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
                {children}
            </main>
        </div>
    );
}
