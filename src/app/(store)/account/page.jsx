import ProtectedRoute from '@/components/common/ProtectedRoute';
import AccountPage from '@/views/AccountPage';

export const metadata = { title: 'My Account' };

export default function Page() {
  return (
    <ProtectedRoute>
      <AccountPage />
    </ProtectedRoute>
  );
}
