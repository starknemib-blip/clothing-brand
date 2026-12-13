import { Suspense } from 'react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import AdminLayout from '@/components/layout/AdminLayout';
import LuxuryLoader from '@/components/common/LuxuryLoader';

export const metadata = { title: 'Admin Console' };

export default function ConsoleLayout({ children }) {
  return (
    <Suspense fallback={<LuxuryLoader label="Loading MAHYAM..." />}>
      <ProtectedRoute adminOnly>
        <AdminLayout>{children}</AdminLayout>
      </ProtectedRoute>
    </Suspense>
  );
}
