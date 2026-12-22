'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import api from '@/api/client';
import { isNativeApp } from '@/lib/capacitor';
import OfferPopupCard from './OfferPopupCard';

function shouldShowPopup(popup) {
  if (typeof window === 'undefined' || !popup?._id) return false;
  const versionKey = `${popup._id}_${popup.updatedAt || 'v1'}`;

  if (popup.displayFrequency === 'every_visit') {
    return true;
  }

  if (popup.displayFrequency === 'once_per_day') {
    const today = new Date().toISOString().slice(0, 10);
    const seen = localStorage.getItem(`ma_popup_day_${versionKey}`);
    return seen !== today;
  }

  // Default: once_per_session
  return sessionStorage.getItem(`ma_popup_sess_${versionKey}`) !== '1';
}

function markPopupSeen(popup) {
  if (typeof window === 'undefined' || !popup?._id) return;
  const versionKey = `${popup._id}_${popup.updatedAt || 'v1'}`;
  if (popup.displayFrequency === 'once_per_day') {
    localStorage.setItem(`ma_popup_day_${versionKey}`, new Date().toISOString().slice(0, 10));
  } else if (popup.displayFrequency === 'once_per_session') {
    sessionStorage.setItem(`ma_popup_sess_${versionKey}`, '1');
  }
}

export default function OfferPopupModal() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [popup, setPopup] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Do not interrupt checkout or admin flows
    if (pathname.startsWith('/admin') || pathname.startsWith('/checkout')) return;

    let cancelled = false;
    let timer = null;

    const platform = isNativeApp() ? 'mobile_app' : 'web';
    api
      .get(`/popups?platform=${platform}`)
      .then(({ data }) => {
        if (cancelled) return;
        const active = data?.activePopup;
        if (!active || !shouldShowPopup(active)) return;

        setPopup(active);
        const delayMs = Math.max(0, Number(active.delaySeconds ?? 2)) * 1000;
        timer = setTimeout(() => {
          if (!cancelled) {
            setVisible(true);
            markPopupSeen(active);
          }
        }, delayMs);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [pathname]);

  const handleClose = () => {
    setVisible(false);
  };

  const handleCta = (p) => {
    setVisible(false);
    if (p?.ctaLink) {
      if (p.ctaLink.startsWith('http')) {
        window.open(p.ctaLink, '_blank', 'noopener,noreferrer');
      } else {
        router.push(p.ctaLink);
      }
    }
  };

  return (
    <AnimatePresence>
      {visible && popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={popup.title || 'Special Offer'}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{
            paddingTop: 'calc(var(--app-safe-top, 0px) + 16px)',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-[390px] max-h-[88vh] overflow-y-auto rounded-2xl"
          >
            <OfferPopupCard popup={popup} onClose={handleClose} onCtaClick={handleCta} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
