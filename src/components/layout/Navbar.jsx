'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  User,
  Heart,
  LogOut,
  LayoutDashboard,
  Package,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useNotifications } from '../../context/NotificationContext';
import { isNativeApp } from '../../lib/capacitor';
import { MonogramMark } from '../common/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Women', to: '/shop?category=women' },
  { label: 'Men', to: '/shop?category=men' },
  { label: 'Kids', to: '/shop?category=kids' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'About', to: '/about' },
];

function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [nativeApp, setNativeApp] = useState(false);
  const [greeting, setGreeting] = useState('Welcome');

  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { searchOpen, setSearchOpen } = useStore();
  const { unreadCount, setDrawerOpen: setNotifOpen } = useNotifications();
  const router = useRouter();
  const pathname = usePathname() || '/';

  useEffect(() => {
    setNativeApp(isNativeApp());
    setGreeting(getTimeGreeting());
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'border-b border-[#EFECE6] shadow-xton pb-2.5' : 'pb-2.5'
        }`}
        style={{
          paddingTop: 'calc(var(--app-safe-top, 0px) + 10px)',
        }}
      >
        <div className="container-xton flex items-center justify-between gap-3">
          {/* Left: MAHYAM Monogram + Wordmark + Subtle Greeting (Matches Mockup) */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="MAHYAM Home">
            <MonogramMark className="w-8 h-6 sm:w-9 sm:h-7 text-black shrink-0" />
            <div className="leading-none">
              <span className="block font-serif text-[15px] sm:text-[18px] font-semibold tracking-[0.26em] text-black">
                MAHYAM
              </span>
              <span className="block text-[10px] sm:text-[11px] text-[#8C867E] font-medium mt-0.5 lg:hidden">
                {greeting} • Discover your style
              </span>
            </div>
          </Link>

          {/* Desktop Luxury Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = item.to === '/' ? pathname === '/' : pathname === item.to;
              return (
                <Link
                  key={item.label}
                  href={item.to}
                  className={`text-[13.5px] font-medium tracking-wide transition-colors ${
                    isActive ? 'text-black font-semibold' : 'text-[#6E6962] hover:text-black'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Minimal Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search store"
              className="p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors"
            >
              <Search className="w-[20px] h-[20px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors"
            >
              <Bell className="w-[20px] h-[20px]" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-black ring-2 ring-white" />
              )}
            </button>

            {/* Desktop Wishlist */}
            <Link
              href={isAuthenticated ? '/account?tab=wishlist' : '/auth'}
              aria-label="Wishlist"
              className="relative hidden lg:inline-flex p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors"
            >
              <Heart className="w-[20px] h-[20px]" strokeWidth={1.75} />
              {user?.wishlist?.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
                  {user.wishlist.length}
                </span>
              )}
            </Link>

            {/* Desktop Bag */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open bag"
              className="relative hidden lg:inline-flex p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors"
            >
              <ShoppingBag className="w-[20px] h-[20px]" strokeWidth={1.75} />
              {itemCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Desktop Account Dropdown */}
            <div
              className="relative hidden lg:block"
              onMouseEnter={() => setAccountOpen(true)}
              onMouseLeave={() => setAccountOpen(false)}
            >
              <Link
                href={isAuthenticated ? '/account' : '/auth'}
                aria-label="Account"
                className="p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors inline-flex items-center"
              >
                <User className="w-[20px] h-[20px]" strokeWidth={1.75} />
              </Link>

              <AnimatePresence>
                {accountOpen && isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full w-52 bg-white border border-[#EAE6DF] rounded-2xl shadow-luxury py-2 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-[#EFECE6]">
                      <p className="text-sm font-semibold text-black truncate m-0">{user.name}</p>
                      <p className="text-xs text-[#7A756E] truncate m-0">{user.email}</p>
                    </div>
                    <Link
                      href="/account?tab=profile"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#F6F4F0]"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      href="/account?tab=orders"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#F6F4F0]"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    {!nativeApp && isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-black hover:bg-[#F6F4F0]"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Subtle Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-full text-black hover:bg-[#F6F4F0] transition-colors"
            >
              <Menu className="w-[20px] h-[20px]" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Minimal Luxury Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center px-4"
          >
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white hover:text-black flex items-center justify-center transition-colors"
              style={{ marginTop: 'var(--app-safe-top, 0px)' }}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full max-w-xl">
              <p className="text-center text-xs uppercase tracking-[0.25em] text-[#E8E2D9] mb-4">
                Search MAHYAM
              </p>
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-5 h-5 text-[#7A756E] absolute left-5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, styles, fabrics..."
                  className="w-full h-14 bg-white pl-13 pr-16 rounded-full text-black text-base focus:outline-none shadow-lg"
                  style={{ paddingLeft: '3.25rem' }}
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-2 top-2 h-10 px-4 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center hover:bg-[#222222] transition-colors"
                >
                  Go
                </button>
              </form>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-white/75">
                {['Silk Dress', 'Wool Coat', 'Blazer', 'Linen Shirt', 'Cashmere'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(`/shop?search=${encodeURIComponent(term)}`);
                    }}
                    className="px-3.5 py-1.5 rounded-full border border-white/25 hover:bg-white hover:text-black text-white transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-6 z-10 overflow-y-auto"
              style={{ paddingTop: 'calc(var(--app-safe-top, 0px) + 20px)' }}
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#EFECE6]">
                  <div className="flex items-center gap-2.5">
                    <MonogramMark className="w-8 h-6 text-black" />
                    <span className="font-serif text-base font-semibold tracking-[0.26em] text-black">
                      MAHYAM
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 rounded-full text-black hover:bg-[#F6F4F0]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col divide-y divide-[#F2EFEA]">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.label}
                      href={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="py-3.5 text-[15px] font-medium text-black hover:text-[#7A756E] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-[15px] font-medium text-black hover:text-[#7A756E] transition-colors"
                  >
                    Contact &amp; Help
                  </Link>
                </nav>
              </div>

              <div className="pt-5 border-t border-[#EFECE6] space-y-2.5">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="default-btn w-full"
                    >
                      My Account ({user.name.split(' ')[0]})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="optional-btn w-full"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="default-btn w-full"
                  >
                    Sign In / Create Account
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
