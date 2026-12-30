'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import ProductCard from '../common/ProductCard';

export default function ProductShowcaseSection({
  eyebrow,
  title,
  products = [],
  ctaText = 'See All',
  ctaLink = '/shop',
  bgClass = 'bg-white',
  limit = 4,
}) {
  if (!products.length) return null;

  return (
    <section className={`py-6 sm:py-10 ${bgClass}`}>
      <div className="container-xton">
        {/* Clean Editorial Header Row: Serif Title Left + "See All >" Right (Matches Mockup) */}
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
          <div>
            {eyebrow && (
              <span className="block text-[10.5px] uppercase tracking-[0.2em] text-[#8C867E] font-semibold mb-0.5">
                {eyebrow}
              </span>
            )}
            <h2 className="font-serif text-[24px] sm:text-[30px] font-semibold text-black leading-tight m-0">
              {title}
            </h2>
          </div>

          <Link
            href={ctaLink}
            className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-medium text-[#6E6962] hover:text-black transition-colors shrink-0 pb-0.5"
          >
            <span>{ctaText}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2-Column Mobile Grid / 4-Column Desktop Grid (Matches Mockup) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8">
          {products.slice(0, limit).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
