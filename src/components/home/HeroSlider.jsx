'use client';

import { useState, useEffect } from 'react';
import { Link } from '@/lib/router';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const FALLBACK_SLIDES = [
  {
    _id: 'slide-1',
    eyebrow: 'Limited Time Offer!',
    title: 'Winter-Spring Collection!',
    subtitle: 'Take 20% Off New Season Must-Haves with code MAHYAM20',
    ctaText: "Shop Women's",
    ctaLink: '/shop?category=women',
    secondaryCtaText: "Shop Men's",
    secondaryCtaLink: '/shop?category=men',
    imageUrl:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=85',
  },
];

export default function HeroSlider({ banners = [] }) {
  const slides = banners.length > 0 ? banners : FALLBACK_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index % slides.length];
  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative h-[540px] sm:h-[620px] lg:h-[700px] w-full overflow-hidden bg-[#f5f5f5] group">
      <AnimatePresence mode="wait">
        <motion.div
          key={current._id || index}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <img
            src={current.imageUrl}
            alt={current.title}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-black/35" />
        </motion.div>
      </AnimatePresence>

      {/* Xton .main-banner-content */}
      <div className="relative z-10 h-full container-xton flex items-center justify-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={`hero-copy-${current._id || index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl text-white px-2"
          >
            <span className="block text-[16px] sm:text-[18px] font-semibold text-white mb-2">
              {current.eyebrow || 'Limited Time Offer!'}
            </span>
            <h1 className="font-heading text-[38px] sm:text-[54px] lg:text-[64px] font-bold text-white leading-[1.1] mb-3">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="text-[15px] sm:text-[17px] text-white/95 font-medium max-w-xl mx-auto">
                {current.subtitle}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to={current.ctaLink || '/shop'}
                className="inline-flex items-center justify-center border border-[#f53f85] bg-[#f53f85] text-white hover:bg-white hover:text-black hover:border-white px-7 py-3 text-[14px] uppercase font-semibold transition-all duration-300"
              >
                {current.ctaText || "Shop Women's"}
              </Link>
              {current.secondaryCtaText && (
                <Link
                  to={current.secondaryCtaLink || '/shop'}
                  className="inline-flex items-center justify-center border border-white bg-transparent text-white hover:bg-[#f53f85] hover:border-[#f53f85] px-7 py-3 text-[14px] uppercase font-semibold transition-all duration-300"
                >
                  {current.secondaryCtaText}
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Xton Owl-style Round Left/Right Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow-md transition-all duration-300 opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow-md transition-all duration-300 opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-6 inset-x-0 z-20 flex items-center justify-center gap-2.5">
            {slides.map((s, idx) => (
              <button
                key={s._id || idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`w-3 h-3 rounded-full transition-all ${
                  idx === index % slides.length ? 'bg-[#f53f85] scale-110' : 'bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
