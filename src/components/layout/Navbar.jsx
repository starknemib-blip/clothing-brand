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
  MapPin,
  Phone,
  Mail,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useNotifications } from '../../context/NotificationContext';
import BrandLogo from '../common/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/shop' },
  { label: "Women's", to: '/shop?category=women' },
  { label: "Men's", to: '/shop?category=men' },
  { label: "Kids'", to: '/shop?category=kids' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [infoSidebarOpen, setInfoSidebarOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { searchOpen, setSearchOpen } = useStore();
  const { unreadCount, setDrawerOpen: setNotifOpen } = useNotifications();
  const router = useRouter();
  const pathname = usePathname() || '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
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
        className={`sticky top-0 z-40 bg-white transition-all duration-300 ${
          scrolled ? 'shadow-xton pb-2' : 'border-b border-[#eeeeee] pb-2.5'
        }`}
        style={{
          paddingTop: scrolled
            ? 'calc(var(--app-safe-top, 0px) + 8px)'
            : 'calc(var(--app-safe-top, 0px) + 10px)',
        }}
      >
        <div className="container-xton flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 -ml-2 text-black hover:text-[#f53f85] transition-colors shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* MAHYAM Brand Logo */}
          <Link href="/" className="flex items-center shrink-0" aria-label="MAHYAM Home">
            <BrandLogo variant="dark" className="h-11 sm:h-14 lg:h-16" />
          </Link>

          {/* Desktop Xton Navigation Menu */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = item.to === '/' ? pathname === '/' : pathname === item.to;
              return (
                <Link
                  key={item.label}
                  href={item.to}
                  className={`font-heading text-[15.5px] font-semibold transition-colors ${isActive && item.to === '/'
                    ? 'text-[#f53f85]'
                    : 'text-black hover:text-[#f53f85]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Xton Option Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search store"
              className="p-1.5 text-black hover:text-[#f53f85] transition-colors"
            >
              <Search className="w-[21px] h-[21px]" />
            </button>

            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative p-1.5 text-black hover:text-[#f53f85] transition-colors"
            >
              <Bell className="w-[21px] h-[21px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#f53f85] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Wishlist */}
            <Link
              href={isAuthenticated ? '/account?tab=wishlist' : '/auth'}
              aria-label="Wishlist"
              className="relative hidden sm:inline-flex p-1.5 text-black hover:text-[#f53f85] transition-colors"
            >
              <Heart className="w-[21px] h-[21px]" />
              {user?.wishlist?.length > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center">
                  {user.wishlist.length}
                </span>
              )}
            </Link>

            {/* Shopping Cart */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open cart"
              className="relative p-1.5 text-black hover:text-[#f53f85] transition-colors"
            >
              <ShoppingBag className="w-[21px] h-[21px]" />
              <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#f53f85] text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            </button>

            {/* Account Dropdown */}
            <div
              className="relative hidden sm:block"
              onMouseEnter={() => setAccountOpen(true)}
              onMouseLeave={() => setAccountOpen(false)}
            >
              <Link
                href={isAuthenticated ? '/account' : '/auth'}
                aria-label="Account"
                className="p-1.5 text-black hover:text-[#f53f85] transition-colors inline-flex items-center"
              >
                <User className="w-[21px] h-[21px]" />
              </Link>

              <AnimatePresence>
                {accountOpen && isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full w-52 bg-white border border-[#eeeeee] shadow-luxury py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[#eeeeee]">
                      <p className="text-sm font-bold text-black truncate">{user.name}</p>
                      <p className="text-xs text-[#777777] truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/account"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#f8f8f8] hover:text-[#f53f85]"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      href="/account?tab=orders"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#f8f8f8] hover:text-[#f53f85]"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#f53f85] hover:bg-[#f8f8f8]"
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

            {/* Xton Burger Info Drawer Button (Desktop) */}
            <button
              type="button"
              onClick={() => setInfoSidebarOpen(true)}
              aria-label="Store info"
              className="hidden lg:flex flex-col gap-[4px] p-2 group"
            >
              <span className="w-5 h-[2px] bg-black group-hover:bg-[#f53f85] transition-colors" />
              <span className="w-3.5 h-[2px] bg-black group-hover:w-5 group-hover:bg-[#f53f85] transition-all" />
              <span className="w-5 h-[2px] bg-black group-hover:bg-[#f53f85] transition-colors" />
            </button>
          </div>
        </div>
      </header>

      {/* Xton Fullscreen Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center px-4"
          >
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="absolute top-7 right-7 text-white hover:text-[#f53f85] transition-colors"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="w-full max-w-2xl">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search here..."
                  className="w-full h-14 bg-white px-6 pr-16 rounded-full text-black text-base focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-2 top-2 h-10 w-12 rounded-full bg-[#f53f85] text-white flex items-center justify-center hover:bg-black transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-white/75">
                <span>Trending:</span>
                {['Silk Dress', 'Wool Coat', 'Blazer', 'Linen Shirt', 'Cashmere'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(`/shop?search=${encodeURIComponent(term)}`);
                    }}
                    className="px-3.5 py-1.5 rounded-full border border-white/25 hover:bg-[#f53f85] hover:border-[#f53f85] text-white transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Xton Desktop Store Info Sidebar Modal */}
      <AnimatePresence>
        {infoSidebarOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInfoSidebarOpen(false)}
              className="absolute inset-0 bg-black/60"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-96 max-w-[90vw] bg-white h-full p-8 overflow-y-auto z-10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#eeeeee]">
                  <BrandLogo variant="dark" className="h-16" />
                  <button
                    type="button"
                    onClick={() => setInfoSidebarOpen(false)}
                    className="p-1.5 text-black hover:text-[#f53f85]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6">
                  <h3 className="font-heading text-xl font-bold text-black mb-3">About The Store</h3>
                  <p className="text-sm text-[#777777] leading-relaxed">
                    MAHYAM brings contemporary fashion for Women, Men, and Kids with carefully
                    selected natural fabrics, modern cuts, and fast pan-India delivery.
                  </p>
                  <ul className="mt-5 space-y-3 text-sm text-black font-medium">
                    <li className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#f53f85] mt-1 shrink-0" />
                      18 Kala Ghoda Heritage Precinct, Mumbai 400001
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-[#f53f85] shrink-0" />
                      +91 77951 58927
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#f53f85] shrink-0" />
                      Mahyamclothing@gmail.com
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-6 border-t border-[#eeeeee]">
                  <h4 className="font-heading text-lg font-bold text-black mb-3">Quick Offers</h4>
                  <div className="space-y-2 text-xs">
                    <div className="p-3 bg-[#f8f8f8] border border-dashed border-[#f53f85]">
                      <strong className="text-[#f53f85]">MAHYAM15</strong> — 15% Off orders above ₹4,999
                    </div>
                    <div className="p-3 bg-[#f8f8f8] border border-dashed border-[#dddddd]">
                      <strong className="text-black">MAHYAM20</strong> — 20% Off orders above ₹9,999
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#eeeeee]">
                <Link
                  href="/shop"
                  onClick={() => setInfoSidebarOpen(false)}
                  className="default-btn w-full"
                >
                  Shop Collection
                </Link>
              </div>
            </motion.aside>
          </div>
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
              className="absolute inset-0 bg-black/60"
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
                <div className="flex items-center justify-between pb-4 border-b border-[#eeeeee]">
                  <BrandLogo variant="dark" className="h-14" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 text-black"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col divide-y divide-[#eeeeee]">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.label}
                      href={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="py-3 font-heading text-base font-semibold text-black hover:text-[#f53f85]"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/track-order"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 font-heading text-base font-semibold text-black hover:text-[#f53f85]"
                  >
                    Track Order
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="py-3 font-heading text-base font-bold text-[#f53f85]"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </nav>
              </div>

              <div className="pt-5 border-t border-[#eeeeee] space-y-2.5">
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
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="default-btn w-full"
                  >
                    Login / Register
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
