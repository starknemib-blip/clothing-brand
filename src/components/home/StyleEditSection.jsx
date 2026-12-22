'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STYLE_EDITS = [
  {
    tag: 'Evening & Occasion',
    title: 'Fluid Silk & Atelier Dresses',
    description:
      'Luminous mulberry silk silhouettes and understated drapery crafted for dinners, galas, and festive evenings.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
    href: '/shop?category=women&isFeatured=true',
    cta: 'Shop Evening Edit',
  },
  {
    tag: 'Modern Tailoring',
    title: 'Sharp Workwear & Suiting',
    description:
      'Unstructured virgin wool blazers, crisp Egyptian cotton shirting, and clean-cut trousers built for all-day poise.',
    image:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85',
    href: '/shop?category=men',
    cta: 'Shop Tailoring',
  },
  {
    tag: 'Effortless Everyday',
    title: 'Weekend Linen & Knitwear',
    description:
      'Breathable organic flax linen and fine-gauge knit essentials designed for relaxed travel and city weekends.',
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
    href: '/shop?isNewArrival=true',
    cta: 'Explore Essentials',
  },
];

export default function StyleEditSection() {
  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container-xton">
        <div className="xton-section-title">
          <span className="xton-sub-title">Curated Style Edit</span>
          <h2 className="xton-heading">Dress For Every Occasion</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {STYLE_EDITS.map((edit) => (
            <Link
              key={edit.title}
              href={edit.href}
              className="group bg-white border border-[#f0f0f0] shadow-luxury overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#f8f8f8]">
                <img
                  src={edit.image}
                  alt={edit.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-black text-[11px] font-bold uppercase tracking-wider px-3 py-1">
                  {edit.tag}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-heading text-[20px] font-bold text-black group-hover:text-[#f53f85] transition-colors">
                  {edit.title}
                </h3>
                <p className="text-[14px] text-[#777777] leading-relaxed mt-2 mb-5 flex-1">
                  {edit.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-black group-hover:text-[#f53f85] transition-colors">
                  {edit.cta}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
