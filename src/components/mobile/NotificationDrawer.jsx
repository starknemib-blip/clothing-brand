'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  X,
  Truck,
  Tag,
  Sparkles,
  CheckCheck,
  Copy,
  BellRing,
  Radio,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNotifications } from '@/context/NotificationContext';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'order', label: 'Orders' },
  { id: 'offer', label: 'Offers' },
];

export default function NotificationDrawer() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    drawerOpen,
    setDrawerOpen,
    socketConnected,
    markAsRead,
    markAllRead,
    enableMobileAlerts,
  } = useNotifications();
  const [tab, setTab] = useState('all');

  const filtered = notifications.filter((n) => {
    if (tab === 'all') return true;
    if (tab === 'offer') return n.type === 'offer' || n.type === 'onboarding';
    return n.type === tab;
  });

  const handleOpen = (n) => {
    markAsRead(n._id);
    setDrawerOpen(false);
    if (n.route) {
      router.push(n.route);
    }
  };

  const copyCode = (e, code) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(code);
    toast.success(`Copied coupon ${code}`);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/60"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.24 }}
            className="relative w-full max-w-md bg-white h-full z-10 flex flex-col shadow-luxury"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#eeeeee] flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold text-black flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#f53f85]" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#f53f85] text-white font-bold">
                      {unreadCount}
                    </span>
                  )}
                </h2>
                <p className="text-[11px] text-[#777777] mt-0.5 flex items-center gap-1.5">
                  <Radio
                    className={`w-3 h-3 ${
                      socketConnected ? 'text-emerald-600 animate-pulse' : 'text-[#f53f85]'
                    }`}
                  />
                  {socketConnected ? 'Socket.IO Live Push Active' : 'Live Sync Active'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close notifications"
                className="p-2 text-black hover:text-[#f53f85]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter tabs + Mark all read */}
            <div className="px-6 py-3 border-b border-[#eeeeee] flex items-center justify-between gap-2 bg-[#fafafa]">
              <div className="flex gap-1.5">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                      tab === t.id
                        ? 'bg-black text-white'
                        : 'bg-white border border-[#e5e5e5] text-[#555555] hover:border-black'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-[#f53f85] hover:underline inline-flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
            </div>

            {/* Enable Mobile Push Banner */}
            <div className="px-6 py-3 bg-[#fff5f9] border-b border-[#f53f85]/20 flex items-center justify-between gap-3">
              <p className="text-xs text-black m-0">
                Get instant alerts for order location &amp; exclusive offers.
              </p>
              <button
                type="button"
                onClick={enableMobileAlerts}
                className="px-3 py-1.5 bg-[#f53f85] text-white text-[11px] font-bold uppercase shrink-0 inline-flex items-center gap-1 hover:bg-black transition-colors"
              >
                <BellRing className="w-3.5 h-3.5" /> Enable
              </button>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#eeeeee]">
              {filtered.length === 0 ? (
                <div className="py-16 px-6 text-center text-sm text-[#777777]">
                  No notifications in this category yet.
                </div>
              ) : (
                filtered.map((n) => {
                  const Icon =
                    n.type === 'order' ? Truck : n.type === 'offer' ? Tag : Sparkles;
                  return (
                    <div
                      key={n._id}
                      onClick={() => handleOpen(n)}
                      className={`px-6 py-4 cursor-pointer transition-colors hover:bg-[#fafafa] ${
                        n.isRead ? 'bg-white' : 'bg-[#fff9fb]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            n.type === 'order'
                              ? 'bg-black text-white'
                              : n.type === 'offer'
                              ? 'bg-[#f53f85]/15 text-[#f53f85]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-black m-0 truncate">
                              {n.title}
                            </p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#f53f85] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#666666] mt-1 leading-relaxed m-0">
                            {n.body}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-[#999999]">
                              {new Date(n.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {n.couponCode && (
                              <button
                                type="button"
                                onClick={(e) => copyCode(e, n.couponCode)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f8f8f8] border border-dashed border-[#f53f85] text-[11px] font-bold text-[#f53f85] hover:bg-[#f53f85] hover:text-white transition-colors"
                              >
                                <Copy className="w-3 h-3" /> {n.couponCode}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
