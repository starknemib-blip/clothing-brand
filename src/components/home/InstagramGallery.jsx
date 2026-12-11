'use client';

import { Instagram } from 'lucide-react';
import { Link } from '@/lib/router';

const GALLERY = [
  {
    img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    caption: "Women's Look",
    to: '/shop?category=women',
  },
  {
    img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    caption: "Men's Tailoring",
    to: '/shop?category=men',
  },
  {
    img: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=600&q=80',
    caption: 'New Arrivals',
    to: '/shop?isNewArrival=true',
  },
  {
    img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80',
    caption: 'Trending Styles',
    to: '/shop?isTrending=true',
  },
  {
    img: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80',
    caption: "Kids' Edit",
    to: '/shop?category=kids',
  },
  {
    img: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80',
    caption: 'Shop All',
    to: '/shop',
  },
];

export default function InstagramGallery() {
  return (
    <section id="instagram" className="pt-14 bg-white">
      {/* Exact Xton .instagram-title */}
      <div className="text-center mb-10">
        <a
          href="#instagram"
          className="inline-flex items-center gap-2.5 text-[15px] uppercase tracking-[2px] font-normal text-black hover:text-[#f53f85] transition-colors"
        >
          <Instagram className="w-5 h-5" />
          Follow us on @mahyam.official
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {GALLERY.map((item) => (
          <Link
            key={item.caption}
            to={item.to}
            className="group relative aspect-square overflow-hidden block"
          >
            <img
              src={item.img}
              alt={item.caption}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span className="w-10 h-10 rounded-[4px] flex items-center justify-center text-white bg-gradient-to-tr from-[#fdf497] via-[#fd5949] to-[#d6249f] translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <Instagram className="w-5 h-5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
