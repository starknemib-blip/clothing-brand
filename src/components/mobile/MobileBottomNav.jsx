'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';

export default function MobileBottomNav() {
  const pathname = usePathname() || '/';
  const { itemCount, setDrawerOpen } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { searchOpen, setSearchOpen } = useStore();

  const isHome = pathname === '/' && !searchOpen;
  const isWishlist = pathname === '/account' && typeof window !== 'undefined' && window.location.search.includes('wishlist');
  const isProfile = (pathname.startsWith('/account') && !isWishlist) || pathname.startsWith('/auth');
  const wishlistCount = user?.wishlist?.length || 0;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFECE6] shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors ${
            isHome ? 'text-black font-semibold' : 'text-[#8C867E] font-medium'
          }`}
        >
          <Home className="w-[21px] h-[21px]" strokeWidth={isHome ? 2.2 : 1.7} fill={isHome ? 'currentColor' : 'none'} />
          <span>Home</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors ${
            searchOpen ? 'text-black font-semibold' : 'text-[#8C867E] font-medium active:text-black'
          }`}
        >
          <Search className="w-[21px] h-[21px]" strokeWidth={searchOpen ? 2.2 : 1.7} />
          <span>Search</span>
        </button>

        <Link
          href={isAuthenticated ? '/account?tab=wishlist' : '/auth?from=%2Faccount%3Ftab%3Dwishlist'}
          className={`flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors ${
            isWishlist ? 'text-black font-semibold' : 'text-[#8C867E] font-medium'
          }`}
        >
          <span className="relative">
            <Heart className="w-[21px] h-[21px]" strokeWidth={isWishlist ? 2.2 : 1.7} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-black ring-2 ring-white" />
            )}
          </span>
          <span>Wishlist</span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium text-[#8C867E] active:text-black transition-colors"
        >
          <span className="relative">
            <ShoppingBag className="w-[21px] h-[21px]" strokeWidth={1.7} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-black text-white text-[9.5px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>

        <Link
          href={isAuthenticated ? '/account' : '/auth'}
          className={`flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors ${
            isProfile ? 'text-black font-semibold' : 'text-[#8C867E] font-medium'
          }`}
        >
          <User className="w-[21px] h-[21px]" strokeWidth={isProfile ? 2.2 : 1.7} />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}
