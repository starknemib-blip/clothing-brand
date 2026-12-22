'use client';

import { Copy, Sparkles, Tag, X, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OfferPopupCard({
  popup,
  onClose,
  onCtaClick,
  isPreview = false,
}) {
  if (!popup) return null;

  const handleCopyCode = () => {
    if (!popup.couponCode) return;
    navigator.clipboard?.writeText(popup.couponCode);
    toast.success(`Coupon ${popup.couponCode} copied!`);
  };

  return (
    <div className="relative w-full max-w-[390px] bg-white overflow-hidden shadow-2xl border border-[#eeeeee] rounded-2xl">
      {/* Close Button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close offer popup"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 text-black hover:bg-black hover:text-white flex items-center justify-center shadow-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Top Editorial Image Banner */}
      {popup.imageUrl ? (
        <div className="relative h-52 sm:h-56 w-full bg-[#111111] overflow-hidden">
          <img
            src={popup.imageUrl}
            alt={popup.title || 'Special Offer'}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          {popup.badge && (
            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 bg-[#f53f85] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
              <Sparkles className="w-3 h-3" />
              {popup.badge}
            </span>
          )}

          {popup.discountText && (
            <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between">
              <span className="inline-block bg-white text-black font-heading font-extrabold text-sm sm:text-base px-3.5 py-1 tracking-wide shadow">
                {popup.discountText}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="relative bg-gradient-to-r from-[#111111] via-[#26121b] to-[#f53f85] px-6 py-7 text-white">
          {popup.badge && (
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3 h-3" />
              {popup.badge}
            </span>
          )}
          {popup.discountText && (
            <p className="font-heading text-2xl font-extrabold text-white tracking-wide m-0">
              {popup.discountText}
            </p>
          )}
        </div>
      )}

      {/* Card Body */}
      <div className="p-5 sm:p-6 text-center">
        <h3 className="font-heading text-xl sm:text-[22px] font-bold text-black leading-snug">
          {popup.title || 'Exclusive Offer Just For You'}
        </h3>

        {popup.subtitle && (
          <p className="text-[13.5px] text-[#666666] leading-relaxed mt-2 mb-0">
            {popup.subtitle}
          </p>
        )}

        {/* Coupon Code Box */}
        {popup.couponCode && (
          <div className="mt-4 flex items-center justify-between gap-2 bg-[#fff5f9] border border-dashed border-[#f53f85] rounded-lg px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-left min-w-0">
              <Tag className="w-4 h-4 text-[#f53f85] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                  Use Promo Code
                </span>
                <span className="font-heading text-sm font-extrabold tracking-widest text-black">
                  {popup.couponCode}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-black text-white text-[11px] font-bold uppercase hover:bg-[#f53f85] transition-colors shrink-0"
            >
              <Copy className="w-3 h-3" /> Copy
            </button>
          </div>
        )}

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => {
            if (isPreview) return;
            onCtaClick?.(popup);
          }}
          className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-[#f53f85] hover:bg-black text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider py-3.5 px-5 rounded-lg transition-colors"
        >
          {popup.ctaText || 'Shop Offer Now'}
          <ArrowRight className="w-4 h-4" />
        </button>

        {onClose && !isPreview && (
          <button
            type="button"
            onClick={onClose}
            className="mt-3 text-xs font-semibold text-[#888888] hover:text-black transition-colors"
          >
            Maybe Later
          </button>
        )}
      </div>
    </div>
  );
}
