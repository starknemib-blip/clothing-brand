import { Suspense } from 'react';
import AdminLoginPage from '@/views/admin/AdminLoginPage';
import LuxuryLoader from '@/components/common/LuxuryLoader';

export const metadata = { title: 'Admin Login' };

export default function Page() {
  return (
    <Suspense fallback={<LuxuryLoader label="Loading MAHYAM..." />}>
      <AdminLoginPage />
    </Suspense>
  );
}
