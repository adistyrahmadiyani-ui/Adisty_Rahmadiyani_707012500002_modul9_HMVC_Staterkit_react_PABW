import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types';

/** Navigasi halaman untuk hasil paginate() Laravel (tautan Inertia, tanpa reload penuh). */
export default function Pagination<T>({
    paginator,
}: {
    paginator: Paginated<T>;
}) {
    if (paginator.last_page <= 1) {
        return (
            <p className="text-sm text-muted-foreground">
                Menampilkan {paginator.total} data
            </p>
        );
    }

    const labelOf = (label: string): string => {
        if (label.includes('Previous')) {
            return 'Sebelumnya';
        }

        if (label.includes('Next')) {
            return 'Berikutnya';
        }

        return label;
    };

    return (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
                Menampilkan {paginator.from ?? 0}–{paginator.to ?? 0} dari{' '}
                {paginator.total} data
            </p>
            <div className="flex flex-wrap gap-1">
                {paginator.links.map((link, index) =>
                    link.url ? (
                        <Button
                            key={index}
                            asChild
                            size="sm"
                            variant={link.active ? 'default' : 'outline'}
                        >
                            <Link href={link.url} preserveScroll>
                                {labelOf(link.label)}
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            key={index}
                            size="sm"
                            variant="outline"
                            disabled
                        >
                            {labelOf(link.label)}
                        </Button>
                    ),
                )}
            </div>
        </div>
    );
}
