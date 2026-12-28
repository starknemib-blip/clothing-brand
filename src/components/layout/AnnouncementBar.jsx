'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, Heart, GitCompare, LogIn, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isNativeApp } from '../../lib/capacitor';

export default function AnnouncementBar() {
  const { isAuthenticated, user, isAdmin } = useAuth();
  const [nativeApp, setNativeApp] = useState(false);

  useEffect(() => {
    setNativeApp(isNativeApp());
  }, []);

  return (
    <div className="store-announcement-bar bg-black text-[#d0d0d0] py-3 text-[13.5px] font-semibold">
      <div className="container-xton flex flex-col md:flex-row items-center justify-between gap-2">
        {/* Left: Welcome & Contact (Exact Xton .header-contact-info) */}
        <ul className="flex flex-wrap items-center justify-center md:justify-start gap-y-1">
          <li className="pr-4 mr-4 border-r border-[#636161]">Welcome to MAHYAM</li>
          <li className="pr-4 mr-4 border-r border-[#636161]">
            Call:{' '}
            <a
              href="tel:+912240908800"
              className="text-[#d0d0d0] hover:text-[#f53f85] transition-colors"
            >
              +91 77951 58927
            </a>
          </li>
          <li className="hidden sm:inline-block text-[#f53f85]">
            Free Shipping Above ₹4,999 • Code: MAHYAM15
          </li>
        </ul>

        {/* Right: Quick Account Links (Exact Xton .header-top-menu) */}
        <ul className="flex flex-wrap items-center justify-center md:justify-end gap-y-1">
          <li className="pr-3.5 mr-3.5 border-r border-[#636161]">
            <Link
              href={isAuthenticated ? '/account' : '/auth'}
              className="inline-flex items-center gap-1.5 text-[#d0d0d0] hover:text-[#f53f85] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              {isAuthenticated ? user.name.split(' ')[0] : 'My Account'}
            </Link>
          </li>
          <li className="pr-3.5 mr-3.5 border-r border-[#636161]">
            <Link
              href={isAuthenticated ? '/account?tab=wishlist' : '/auth'}
              className="inline-flex items-center gap-1.5 text-[#d0d0d0] hover:text-[#f53f85] transition-colors"
            >
              <Heart className="w-3.5 h-3.5" />
              Wishlist
            </Link>
          </li>
          <li className="pr-3.5 mr-3.5 border-r border-[#636161]">
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1.5 text-[#d0d0d0] hover:text-[#f53f85] transition-colors"
            >
              <Truck className="w-3.5 h-3.5" />
              Track Order
            </Link>
          </li>
          <li>
            {!nativeApp && isAdmin ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-[#f53f85] hover:text-white transition-colors"
              >
                <GitCompare className="w-3.5 h-3.5" />
                Admin
              </Link>
            ) : (
              <Link
                href={isAuthenticated ? '/account?tab=orders' : '/auth'}
                className="inline-flex items-center gap-1.5 text-[#d0d0d0] hover:text-[#f53f85] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                {isAuthenticated ? 'Orders' : 'Login'}
              </Link>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}
