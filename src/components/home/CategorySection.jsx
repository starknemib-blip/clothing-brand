'use client';

import { Link } from '@/lib/router';

export default function CategorySection({ categories = [] }) {
  const cards = categories.slice(0, 3);

  return (
    <section className="pt-20 pb-14 bg-white">
      <div className="container-xton">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {cards.map((cat, idx) => (
            <div
              key={cat._id || cat.slug}
              className="group relative overflow-hidden rounded-[5px] aspect-[4/3] bg-[#f5f5f5]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Exact Xton .single-categories-box .content */}
              <div className="absolute right-0 bottom-0 p-6 text-right z-10">
                <span className="block text-[14px] font-semibold text-white mb-1 transition-transform duration-500 translate-y-4 group-hover:-translate-y-2">
                  {idx === 0 ? "Don't Miss Today" : idx === 1 ? 'New Collection' : 'Fresh Styles'}
                </span>
                <h3 className="font-heading text-[26px] sm:text-[28px] font-bold text-white leading-tight transition-transform duration-500 translate-y-4 group-hover:-translate-y-2">
                  {cat.name}
                </h3>
                <span className="inline-block mt-3 border border-[#f53f85] bg-[#f53f85] text-white px-5 py-2 text-[13px] font-semibold uppercase opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                  Discover Now
                </span>
              </div>

              <Link
                to={`/shop?category=${cat.slug}`}
                aria-label={cat.name}
                className="absolute inset-0 z-20"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
