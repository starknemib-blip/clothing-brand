'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '@/api/client';
import { DEMO_BANNERS, DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/data/demoFallback';
import HeroSlider from '@/components/home/HeroSlider';
import CategorySection from '@/components/home/CategorySection';
import ProductShowcaseSection from '@/components/home/ProductShowcaseSection';

export default function HomePage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [data, setData] = useState({
    banners: [],
    categories: [],
    allProducts: [],
    newArrivals: [],
    bestSellers: [],
    featured: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/banners'),
      api.get('/categories'),
      api.get('/products?limit=24'),
      api.get('/products?isNewArrival=true&limit=8'),
      api.get('/products?isBestSeller=true&limit=8'),
      api.get('/products?isFeatured=true&limit=8'),
    ])
      .then(([bannersRes, catRes, allRes, newRes, bestRes, featRes]) => {
        if (!active) return;
        setData({
          banners: bannersRes.data.banners || [],
          categories: catRes.data.categories || [],
          allProducts: allRes.data.products || [],
          newArrivals: newRes.data.products || [],
          bestSellers: bestRes.data.products || [],
          featured: featRes.data.products || [],
        });
      })
      .catch(() => {
        if (!active) return;
        setData({
          banners: DEMO_BANNERS,
          categories: DEMO_CATEGORIES,
          allProducts: DEMO_PRODUCTS,
          newArrivals: DEMO_PRODUCTS.filter((p) => p.isNewArrival),
          bestSellers: DEMO_PRODUCTS.filter((p) => p.isBestSeller),
          featured: DEMO_PRODUCTS.filter((p) => p.isFeatured),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroBanners = data.banners.filter((b) => b.placement === 'hero');

  // Filter Featured grid smoothly when user taps a circular category icon
  const filteredFeatured = useMemo(() => {
    if (activeCategory === 'all') {
      return data.featured.length > 0 ? data.featured : data.allProducts;
    }
    if (activeCategory === 'new') {
      return data.newArrivals.length > 0 ? data.newArrivals : data.allProducts;
    }
    const matched = data.allProducts.filter((p) => {
      const catSlug = typeof p.category === 'object' ? p.category?.slug : p.categorySlug;
      return String(catSlug || '').toLowerCase() === activeCategory.toLowerCase();
    });
    return matched.length > 0 ? matched : data.featured;
  }, [activeCategory, data]);

  const activeCategoryTitle = useMemo(() => {
    if (activeCategory === 'all') return 'Featured';
    if (activeCategory === 'new') return 'New Arrivals';
    const found = data.categories.find((c) => c.slug === activeCategory);
    return found ? found.name : 'Featured';
  }, [activeCategory, data.categories]);

  const activeCategoryLink =
    activeCategory === 'all'
      ? '/shop?isFeatured=true'
      : activeCategory === 'new'
      ? '/shop?isNewArrival=true'
      : `/shop?category=${encodeURIComponent(activeCategory)}`;

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      router.push('/shop');
      return;
    }
    router.push(`/shop?search=${encodeURIComponent(q)}`);
  };

  return (
    <div className="bg-white pb-6">
      {/* Rounded Search Bar + Black Filter Button (Exact Mockup Match) */}
      <section className="pt-2 pb-1 sm:pt-3 bg-white">
        <div className="container-xton">
          <form onSubmit={handleSearch} className="flex items-center gap-2.5 max-w-2xl lg:mx-auto">
            <div className="relative flex-1">
              <Search
                className="w-[18px] h-[18px] text-[#8C867E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, brands..."
                className="w-full h-11 sm:h-12 rounded-2xl bg-[#F6F4F0] border border-[#EFECE6] pl-11 pr-4 text-sm text-black placeholder:text-[#8C867E] focus:border-black focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <Link
              href="/shop"
              aria-label="Filter and browse all products"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-black text-white hover:bg-[#222222] flex items-center justify-center shrink-0 transition-colors shadow-sm"
            >
              <SlidersHorizontal className="w-[18px] h-[18px]" strokeWidth={1.8} />
            </Link>
          </form>
        </div>
      </section>

      {/* Rounded Luxury Editorial Hero Card + Pill Dots */}
      <HeroSlider banners={heroBanners} />

      {/* Circular Category Icon Row */}
      <CategorySection
        categories={data.categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Loading Skeleton matching 2-column Luxury Cards */}
      {loading ? (
        <section className="py-6 sm:py-10 bg-white">
          <div className="container-xton">
            <div className="flex items-center justify-between mb-5">
              <div className="h-7 w-28 rounded-lg bg-[#F6F4F0] animate-pulse" />
              <div className="h-4 w-16 rounded-lg bg-[#F6F4F0] animate-pulse" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[4/5] rounded-2xl bg-[#F6F4F0] animate-pulse" />
                  <div className="h-4 w-3/4 rounded bg-[#F6F4F0] animate-pulse" />
                  <div className="h-4 w-1/3 rounded bg-[#F6F4F0] animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Primary Featured Grid (Dynamically responds to circular categories) */}
          <ProductShowcaseSection
            title={activeCategoryTitle}
            products={filteredFeatured}
            ctaText="See All"
            ctaLink={activeCategoryLink}
            limit={8}
          />

          {/* New Arrivals */}
          {activeCategory !== 'new' && (
            <ProductShowcaseSection
              eyebrow="Just Landed"
              title="New Arrivals"
              products={data.newArrivals}
              ctaText="See All"
              ctaLink="/shop?isNewArrival=true"
              bgClass="bg-[#FAF9F7]"
              limit={4}
            />
          )}

          {/* Best Sellers */}
          <ProductShowcaseSection
            eyebrow="Most Coveted"
            title="Best Sellers"
            products={data.bestSellers}
            ctaText="See All"
            ctaLink="/shop?isBestSeller=true"
            limit={4}
          />
        </>
      )}
    </div>
  );
}
