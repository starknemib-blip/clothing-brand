'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Search, Store, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';

export default function MobileBottomNav() {
  const pathname = usePathname() || '/';
  const { itemCount, setDrawerOpen } = useCart();
  const { isAuthenticated } = useAuth();
  const { setSearchOpen } = useStore();

  const isHome = pathname === '/';
  const isShop = pathname.startsWith('/shop') || pathname.startsWith('/product');
  const isAccount = pathname.startsWith('/account') || pathname.startsWith('/auth');

  return (
    <nav
      aria-label="Mobile Navigation"
      className="mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#eeeeee] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
            isHome ? 'text-[#f53f85]' : 'text-[#555555]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
            isShop ? 'text-[#f53f85]' : 'text-[#555555]'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#555555] active:text-[#f53f85]"
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#555555] active:text-[#f53f85]"
        >
          <span className="relative">
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#f53f85] text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>

        <Link
          href={isAuthenticated ? '/account' : '/auth'}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
            isAccount ? 'text-[#f53f85]' : 'text-[#555555]'
          }`}
        >
          <User className="w-5 h-5" />
          <span>{isAuthenticated ? 'Account' : 'Login'}</span>
        </Link>
      </div>
    </nav>
  );
}
