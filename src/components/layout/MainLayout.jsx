'use client';

import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import QuickViewModal from '../common/QuickViewModal';
import MobileBottomNav from '../mobile/MobileBottomNav';
import NotificationDrawer from '../mobile/NotificationDrawer';
import OfferPopupModal from '../mobile/OfferPopupModal';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-charcoal">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 pb-16 lg:pb-0">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <NotificationDrawer />
      <OfferPopupModal />
      <QuickViewModal />
    </div>
  );
}
