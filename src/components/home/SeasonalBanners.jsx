'use client';

import { Link } from '@/lib/router';

export default function SeasonalBanners({ banners = [] }) {
  if (!banners.length) return null;

  return (
    <section className="py-16 bg-[#f8f8f8]">
      <div className="container-xton">
        <div className="xton-section-title">
          <span className="xton-sub-title">Seasonal Collection</span>
          <h2 className="xton-heading">Trending Seasonal Edits</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {banners.slice(0, 2).map((banner, idx) => (
            <div
              key={banner._id || idx}
              className="group relative overflow-hidden rounded-[5px] aspect-[16/10] bg-white"
            >
              <img
                src={banner.imageUrl}
                alt={banner.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Xton .categories-box crisp white corner tag */}
              <div className="absolute top-6 left-6 bg-white px-6 py-3 shadow-sm z-10 max-w-[80%]">
                <span className="block text-xs font-bold uppercase text-[#f53f85]">
                  {banner.badge || 'Seasonal'}
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-bold italic text-black group-hover:text-[#f53f85] transition-colors">
                  {banner.title}
                </h3>
              </div>

              <div className="absolute bottom-6 left-6 z-10">
                <span className="default-btn px-5 py-2 text-xs">
                  {banner.ctaText || 'Shop Now'}
                </span>
              </div>

              <Link
                to={banner.ctaLink || '/shop'}
                aria-label={banner.title}
                className="absolute inset-0 z-20"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
