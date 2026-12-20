'use client';

import { Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { StoreProvider } from '@/context/StoreContext';
import { NotificationProvider } from '@/context/NotificationContext';
import LuxuryLoader from '@/components/common/LuxuryLoader';
import CapacitorBridge from '@/components/mobile/CapacitorBridge';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        <StoreProvider>
          <NotificationProvider>
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3200,
                style: {
                  background: '#000000',
                  color: '#ffffff',
                  borderRadius: '2px',
                  fontSize: '13px',
                  fontWeight: '600',
                  borderLeft: '4px solid #f53f85',
                },
              }}
            />
            <CapacitorBridge />
            <Suspense fallback={<LuxuryLoader label="Loading MAHYAM..." />}>{children}</Suspense>
          </NotificationProvider>
        </StoreProvider>
      </CartProvider>
    </AuthProvider>
  );
}
