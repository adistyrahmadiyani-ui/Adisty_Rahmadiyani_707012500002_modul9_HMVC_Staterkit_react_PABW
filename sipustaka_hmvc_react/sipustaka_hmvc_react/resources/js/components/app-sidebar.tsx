import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    LayoutGrid,
    Package,
    ShoppingCart,
    Sprout,
    UserCircle,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

/** Nama ikon dari shared props `menus` -> komponen ikon lucide. */
const icons: Record<string, LucideIcon> = {
    'layout-grid': LayoutGrid,
    'book-open': BookOpen,
    'clipboard-list': ClipboardList,
    users: Users,
    package: Package,
    'shopping-cart': ShoppingCart,
    sprout: Sprout,
    'user-circle': UserCircle,
};

export function AppSidebar() {
    // Menu dikirim server (HandleInertiaRequests::share) dan sudah disaring per role.
    const { menus } = usePage().props;

    const mainNavItems: NavItem[] = menus.map((menu) => ({
        title: menu.title,
        href: menu.href,
        icon: icons[menu.icon] ?? LayoutGrid,
    }));

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
