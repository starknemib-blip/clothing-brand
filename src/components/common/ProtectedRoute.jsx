'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import LuxuryLoader from './LuxuryLoader';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || '/';

  const needsRedirect = !loading && (!isAuthenticated || (adminOnly && !isAdmin));

  useEffect(() => {
    if (!needsRedirect) return;
    const base = adminOnly ? '/admin/login' : '/auth';
    router.replace(`${base}?from=${encodeURIComponent(pathname)}`);
  }, [needsRedirect, adminOnly, pathname, router]);

  if (loading || needsRedirect) return <LuxuryLoader label="Verifying credentials..." />;

  return children;
}
