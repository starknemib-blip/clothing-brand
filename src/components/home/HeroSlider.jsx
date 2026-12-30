'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { MonogramMark } from '../common/BrandLogo';

const FALLBACK_SLIDES = [
  {
    _id: 'slide-1',
    eyebrow: 'NEW SEASON',
    title: 'Up to 40% Off',
    subtitle: 'Shop the latest collection',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    imageUrl:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85',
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
    <section className="pt-2 pb-4 sm:pt-4 sm:pb-6 bg-white">
      <div className="container-xton">
        <div className="relative h-[220px] sm:h-[340px] lg:h-[440px] w-full overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#111111] group shadow-[0_14px_40px_rgba(0,0,0,0.1)]">
          {/* Editorial Background Image */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current._id || index}
              initial={{ opacity: 0.35, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0"
            >
              <img
                src={current.imageUrl}
                alt={current.title}
                className="w-full h-full object-cover object-center sm:object-top"
              />
              {/* Luxury Dark-to-Warm Gradient matching mockup */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/25" />
            </motion.div>
          </AnimatePresence>

          {/* Subtle Architectural M Watermark on Right */}
          <div className="pointer-events-none absolute right-4 sm:right-10 top-5 sm:top-8 opacity-20">
            <MonogramMark className="w-24 h-18 sm:w-40 sm:h-28 text-white" />
          </div>

          {/* Left-Aligned Luxury Editorial Copy */}
          <div className="relative z-10 h-full flex items-center px-6 sm:px-12 lg:px-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={`hero-copy-${current._id || index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="max-w-lg text-white"
              >
                <span className="block text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#E8E2D9] font-medium mb-1.5 sm:mb-2.5">
                  {current.eyebrow || 'NEW SEASON'}
                </span>
                <h1 className="font-serif text-[28px] sm:text-[46px] lg:text-[56px] font-medium text-white leading-[1.06] mb-1.5 sm:mb-3 line-clamp-2">
                  {current.title}
                </h1>
                {current.subtitle && (
                  <p className="text-[12px] sm:text-[15px] text-white/80 font-normal line-clamp-1 sm:line-clamp-2 max-w-md mb-0">
                    {current.subtitle}
                  </p>
                )}

                <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={current.ctaLink || '/shop'}
                    className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-[#E8E2D9] px-5 sm:px-7 py-2 sm:py-3 text-[12px] sm:text-[13.5px] font-semibold transition-colors shadow-sm"
                  >
                    <span>{current.ctaText || 'Shop Now'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Prev / Next Arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 text-black hover:bg-white items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 text-black hover:bg-white items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Minimalist Pill Dots Underneath Card (Exact Mockup Match) */}
        {slides.length > 1 && (
          <div className="mt-3.5 flex items-center justify-center gap-1.5">
            {slides.map((s, idx) => {
              const active = idx === index % slides.length;
              return (
                <button
                  key={s._id || idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    active ? 'w-5 bg-black' : 'w-1.5 bg-[#D9D4CC] hover:bg-[#99938B]'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
