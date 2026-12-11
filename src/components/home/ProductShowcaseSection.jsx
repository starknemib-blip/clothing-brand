'use client';

import { Link } from '@/lib/router';
import ProductCard from '../common/ProductCard';

export default function ProductShowcaseSection({
  eyebrow,
  title,
  products = [],
  ctaText = 'View All Products',
  ctaLink = '/shop',
  bgClass = 'bg-white',
}) {
  if (!products.length) return null;

  return (
    <section className={`py-16 lg:py-20 ${bgClass}`}>
      <div className="container-xton">
        {/* Exact Xton .section-title */}
        <div className="xton-section-title">
          {eyebrow && <span className="xton-sub-title">{eyebrow}</span>}
          <h2 className="xton-heading">{title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-10">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to={ctaLink} className="optional-btn">
            {ctaText}
          </Link>
        </div>
      </div>
    </section>
  );
}
