import { Outlet } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import QuickViewModal from '../common/QuickViewModal';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-charcoal">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
    </div>
  );
}
