import { Suspense } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import LuxuryLoader from '@/components/common/LuxuryLoader';

export default function StoreLayout({ children }) {
  return (
    <Suspense fallback={<LuxuryLoader label="Loading MAHYAM..." />}>
      <MainLayout>{children}</MainLayout>
    </Suspense>
  );
}
