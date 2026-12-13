import ProtectedRoute from '@/components/common/ProtectedRoute';
import AccountPage from './AccountClient';

export const metadata = { title: 'My Account' };

export default function Page() {
  return (
    <ProtectedRoute>
      <AccountPage />
    </ProtectedRoute>
  );
}
