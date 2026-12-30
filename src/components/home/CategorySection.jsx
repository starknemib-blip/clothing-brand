'use client';

import Link from 'next/link';
import {
  LayoutGrid,
  Shirt,
  Sparkles,
  ShoppingBag,
  Tag,
  MoreHorizontal,
  Crown,
} from 'lucide-react';

const ICON_BY_SLUG = {
  all: LayoutGrid,
  women: Crown,
  men: Shirt,
  kids: Sparkles,
  new: Tag,
  accessories: ShoppingBag,
};

export default function CategorySection({
  categories = [],
  activeCategory = 'all',
  onSelectCategory,
}) {
  const dynamicItems = categories.slice(0, 4).map((cat) => ({
    id: cat.slug,
    label: cat.name.replace(/'s\s*Fashion/i, '').replace(/\s*Collection/i, '').trim(),
    href: `/shop?category=${encodeURIComponent(cat.slug)}`,
    Icon: ICON_BY_SLUG[cat.slug] || ShoppingBag,
  }));

  const items = [
    { id: 'all', label: 'All', href: '/shop', Icon: LayoutGrid },
    ...(dynamicItems.length > 0
      ? dynamicItems
      : [
          { id: 'women', label: 'Women', href: '/shop?category=women', Icon: Crown },
          { id: 'men', label: 'Men', href: '/shop?category=men', Icon: Shirt },
          { id: 'kids', label: 'Kids', href: '/shop?category=kids', Icon: Sparkles },
        ]),
    { id: 'new', label: 'New', href: '/shop?isNewArrival=true', Icon: Tag },
    { id: 'more', label: 'More', href: '/shop', Icon: MoreHorizontal, isLinkOnly: true },
  ];

  return (
    <section className="py-3 sm:py-5 bg-white">
      <div className="container-xton">
        <div className="flex items-start justify-between sm:justify-center gap-3 sm:gap-8 overflow-x-auto pb-1 no-scrollbar">
          {items.map(({ id, label, href, Icon, isLinkOnly }) => {
            const isActive = activeCategory === id;

            const circleClass = `w-13 h-13 sm:w-15 sm:h-15 rounded-full flex items-center justify-center transition-all duration-200 ${
              isActive
                ? 'bg-black text-white shadow-[0_6px_16px_rgba(0,0,0,0.18)]'
                : 'bg-[#F6F4F0] text-[#1A1A1A] hover:bg-[#E8E2D9]'
            }`;

            const content = (
              <>
                <span className={circleClass} style={{ width: '54px', height: '54px' }}>
                  <Icon className="w-5 h-5" strokeWidth={1.7} />
                </span>
                <span
                  className={`mt-2 text-[11.5px] sm:text-xs tracking-tight text-center line-clamp-1 ${
                    isActive ? 'text-black font-semibold' : 'text-[#6E6962] font-medium'
                  }`}
                >
                  {label}
                </span>
              </>
            );

            if (isLinkOnly || !onSelectCategory) {
              return (
                <Link
                  key={id}
                  href={href}
                  className="flex flex-col items-center shrink-0 min-w-[58px]"
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectCategory(id)}
                className="flex flex-col items-center shrink-0 min-w-[58px]"
              >
                {content}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
