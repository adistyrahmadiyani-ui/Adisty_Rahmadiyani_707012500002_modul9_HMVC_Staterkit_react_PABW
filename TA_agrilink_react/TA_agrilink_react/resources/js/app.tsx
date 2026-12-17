import { createInertiaApp } from '@inertiajs/react';
import type { ResolvedComponent } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

type PageModule = () => Promise<{ default: ResolvedComponent }>;

/**
 * Peta nama halaman Inertia -> berkas halaman.
 *
 *  - Halaman inti : resources/js/pages/dashboard.tsx
 *                   -> Inertia::render('dashboard')
 *  - Halaman modul: Modules/Buku/resources/js/pages/index.tsx
 *                   -> Inertia::render('buku/index')   (nama modul huruf kecil)
 */
const corePages = import.meta.glob<{ default: ResolvedComponent }>(
    './pages/**/*.tsx',
);
const modulePages = import.meta.glob<{ default: ResolvedComponent }>(
    '../../Modules/*/resources/js/pages/**/*.tsx',
);

const pages: Record<string, PageModule> = {};

for (const [path, loader] of Object.entries(corePages)) {
    pages[path.replace('./pages/', '').replace(/\.tsx$/, '')] = loader;
}

for (const [path, loader] of Object.entries(modulePages)) {
    const match = path.match(
        /Modules\/([^/]+)\/resources\/js\/pages\/(.+)\.tsx$/,
    );

    if (match) {
        pages[`${match[1].toLowerCase()}/${match[2]}`] = loader;
    }
}

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: async (name) => {
        const loader = pages[name];

        if (!loader) {
            throw new Error(`Halaman Inertia "${name}" tidak ditemukan.`);
        }

        return (await loader()).default;
    },
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'error':
            case name === 'agrilink/index': // katalog publik (dapat dibuka tanpa login)
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
