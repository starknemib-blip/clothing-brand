'use client';

import { useState, useMemo } from 'react';
import ProductCard from '../common/ProductCard';

const COLLECTIONS = ['All Trending', 'Evening Silk', 'Minimalist Tailoring', 'Resort Linen'];

export default function TrendingCollections({ products = [] }) {
  const [activeTab, setActiveTab] = useState('All Trending');

  const filtered = useMemo(() => {
    if (activeTab === 'All Trending') return products.slice(0, 4);
    const byTag = products.filter(
      (p) => (p.collectionTag || '').toLowerCase() === activeTab.toLowerCase()
    );
    return (byTag.length ? byTag : products).slice(0, 4);
  }, [activeTab, products]);

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container-xton">
        <div className="xton-section-title mb-8">
          <span className="xton-sub-title">See Our Collection</span>
          <h2 className="xton-heading">Trending Collections</h2>
        </div>

        {/* Clean Xton Pill/Border Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {COLLECTIONS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 text-sm font-semibold border transition-colors ${
                activeTab === tab
                  ? 'bg-[#f53f85] border-[#f53f85] text-white'
                  : 'bg-white border-[#eeeeee] text-black hover:border-[#f53f85] hover:text-[#f53f85]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-10">
          {filtered.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
