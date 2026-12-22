'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  Package,
  Users,
  Tag,
  Image as ImageIcon,
  Megaphone,
  MessageSquare,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import BrandLogo from '@/components/common/BrandLogo';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products & Stock', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/banners', label: 'Homepage Banners', icon: ImageIcon },
  { to: '/admin/popups', label: 'Offer Popups', icon: Megaphone },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname() || '/admin';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarContent = (
    <div className="h-full flex flex-col bg-obsidian text-ivory">
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="inline-block" aria-label="MAHYAM Home">
          <BrandLogo variant="light" className="h-20" />
        </Link>
        <span className="text-[10px] uppercase tracking-luxury text-champagne block mt-2">
          Admin Console
        </span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => {
          const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              href={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-editorial transition-colors ${
                isActive
                  ? 'bg-champagne text-obsidian font-semibold'
                  : 'text-ivory/75 hover:bg-white/10 hover:text-ivory'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 text-xs text-ivory/60">
          <p className="text-ivory font-medium truncate">{user?.name}</p>
          <p className="truncate text-[11px]">{user?.email}</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-2 text-xs text-ivory/80 hover:text-champagne"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Storefront
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-400 hover:text-red-300 text-left"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div onClick={() => setSidebarOpen(false)} className="absolute inset-0 bg-obsidian/60" />
          <aside className="relative w-64 h-full z-10">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="lg:hidden bg-obsidian text-ivory px-4 pb-3 flex items-center justify-between"
          style={{ paddingTop: 'calc(var(--app-safe-top, 0px) + 12px)' }}
        >
          <button type="button" onClick={() => setSidebarOpen(true)} className="p-2">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-serif tracking-editorial text-lg">ADMIN CONSOLE</span>
          <Link href="/" className="text-xs text-champagne">
            Store
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
