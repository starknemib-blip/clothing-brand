'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react';
import api, { formatINR } from '@/api/client';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/data/demoFallback';
import PageTitle from '@/components/common/PageTitle';
import ProductCard from '@/components/common/ProductCard';
import LuxuryLoader from '@/components/common/LuxuryLoader';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Sort by Latest' },
  { value: 'popularity', label: 'Sort by Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Sort by Rating' },
];

export default function ShopPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [facets, setFacets] = useState({ colors: [], minPrice: 0, maxPrice: 35000 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const category = searchParams.get('category') || 'all';
  const size = searchParams.get('size') || '';
  const color = searchParams.get('color') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;
  const isNewArrival = searchParams.get('isNewArrival') || '';
  const isBestSeller = searchParams.get('isBestSeller') || '';
  const isTrending = searchParams.get('isTrending') || '';
  const isFeatured = searchParams.get('isFeatured') || '';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setCategories(DEMO_CATEGORIES));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (size) params.set('size', size);
      if (color) params.set('color', color);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      if (isNewArrival) params.set('isNewArrival', isNewArrival);
      if (isBestSeller) params.set('isBestSeller', isBestSeller);
      if (isTrending) params.set('isTrending', isTrending);
      if (isFeatured) params.set('isFeatured', isFeatured);
      params.set('page', String(page));
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
      if (data.facets) setFacets(data.facets);
    } catch {
      const filtered = DEMO_PRODUCTS.filter((p) => {
        if (category && category !== 'all' && p.categorySlug !== category) return false;
        if (size && !p.sizes.includes(size)) return false;
        if (color && !p.colors.some((c) => c.name.toLowerCase() === color.toLowerCase())) return false;
        if (maxPrice && p.price > Number(maxPrice)) return false;
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
        if (isNewArrival && !p.isNewArrival) return false;
        if (isBestSeller && !p.isBestSeller) return false;
        if (isTrending && !p.isTrending) return false;
        if (isFeatured && !p.isFeatured) return false;
        return true;
      });
      setProducts(filtered);
      setPagination({ total: filtered.length, page: 1, pages: 1 });
    } finally {
      setLoading(false);
    }
  }, [category, size, color, maxPrice, search, sort, page, isNewArrival, isBestSeller, isTrending, isFeatured]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    const qs = next.toString();
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false });
  };

  const clearAllFilters = () => {
    router.replace('/shop', { scroll: false });
    setSearchInput('');
  };

  const headingTitle = isNewArrival
    ? 'New Arrivals'
    : isBestSeller
    ? 'Best Sellers'
    : isTrending
    ? 'Trending Collections'
    : category === 'women'
    ? "Women's Fashion"
    : category === 'men'
    ? "Men's Fashion"
    : category === 'kids'
    ? "Kids' Collection"
    : 'Shop All Products';

  const FilterPanel = (
    <div className="space-y-8">
      {/* Search Widget */}
      <div>
        <h3 className="font-heading text-[18px] font-bold text-black pb-2 mb-4 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-10 before:h-[2px] before:bg-[#f53f85]">
          Search
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', searchInput.trim());
          }}
          className="relative"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="input-xton pr-10"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#f53f85]"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Collections Widget */}
      <div>
        <h3 className="font-heading text-[18px] font-bold text-black pb-2 mb-4 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-10 before:h-[2px] before:bg-[#f53f85]">
          Collections
        </h3>
        <ul className="space-y-2.5 text-[15px]">
          <li>
            <button
              type="button"
              onClick={() => updateParam('category', 'all')}
              className={`w-full text-left flex justify-between font-medium transition-colors ${
                category === 'all' ? 'text-[#f53f85] font-bold' : 'text-[#555555] hover:text-[#f53f85]'
              }`}
            >
              <span>All Collections</span>
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat._id}>
              <button
                type="button"
                onClick={() => updateParam('category', cat.slug)}
                className={`w-full text-left flex justify-between font-medium transition-colors ${
                  category === cat.slug
                    ? 'text-[#f53f85] font-bold'
                    : 'text-[#555555] hover:text-[#f53f85]'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-xs text-[#999999]">({cat.productCount})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Size Widget */}
      <div>
        <h3 className="font-heading text-[18px] font-bold text-black pb-2 mb-4 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-10 before:h-[2px] before:bg-[#f53f85]">
          Size
        </h3>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateParam('size', size === s ? '' : s)}
              className={`w-11 h-9 text-xs font-bold border transition-colors ${
                size === s
                  ? 'border-[#f53f85] bg-[#f53f85] text-white'
                  : 'border-[#eeeeee] text-[#555555] hover:border-[#f53f85] hover:text-[#f53f85]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color Widget */}
      {facets.colors?.length > 0 && (
        <div>
          <h3 className="font-heading text-[18px] font-bold text-black pb-2 mb-4 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-10 before:h-[2px] before:bg-[#f53f85]">
            Color
          </h3>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const active = color.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => updateParam('color', active ? '' : c.name)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#f53f85] text-[#f53f85]'
                      : 'border-[#eeeeee] text-[#555555] hover:border-black'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#dddddd]"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Widget */}
      <div>
        <div className="flex items-center justify-between pb-2 mb-4 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-10 before:h-[2px] before:bg-[#f53f85]">
          <h3 className="font-heading text-[18px] font-bold text-black">Price</h3>
          <span className="text-xs font-bold text-[#f53f85]">
            {maxPrice ? formatINR(maxPrice) : 'All'}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={Math.max(30000, facets.maxPrice || 30000)}
          step={500}
          value={maxPrice || Math.max(30000, facets.maxPrice || 30000)}
          onChange={(e) => updateParam('maxPrice', e.target.value)}
          className="w-full accent-[#f53f85] cursor-pointer"
        />
        <div className="flex justify-between text-xs text-[#777777] mt-1">
          <span>₹3,000</span>
          <span>{formatINR(Math.max(30000, facets.maxPrice || 30000))}</span>
        </div>
      </div>

      <button type="button" onClick={clearAllFilters} className="optional-btn w-full py-2.5 text-xs">
        <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
      </button>
    </div>
  );

  return (
    <>
      <PageTitle title={headingTitle} breadcrumb="Products" />

      <section className="py-14 bg-white">
        <div className="container-xton">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Sidebar */}
            <aside className="hidden lg:block lg:col-span-3">{FilterPanel}</aside>

            {/* Right Products Area */}
            <div className="lg:col-span-9">
              {/* Xton .products-filter-options bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-[#eeeeee]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="lg:hidden optional-btn py-2 px-4 text-xs"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
                  </button>
                  <p className="text-[14.5px] text-[#777777] m-0">
                    Showing <strong className="text-black">{products.length}</strong> of{' '}
                    <strong className="text-black">{pagination.total}</strong> results
                  </p>
                </div>

                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="border border-[#eeeeee] bg-[#f8f8f8] px-4 py-2 text-sm text-black font-medium focus:border-[#f53f85] focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {loading ? (
                <LuxuryLoader label="Loading products..." />
              ) : products.length === 0 ? (
                <div className="bg-[#f8f8f8] py-16 px-6 text-center border border-[#eeeeee]">
                  <h3 className="font-heading text-2xl font-bold text-black">No products found</h3>
                  <p className="text-sm text-[#777777] mt-2">
                    Try clearing or adjusting your active filters.
                  </p>
                  <button type="button" onClick={clearAllFilters} className="default-btn mt-5">
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-10">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>

                  {pagination.pages > 1 && (
                    <div className="mt-12 flex items-center justify-center gap-2">
                      {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => updateParam('page', String(p))}
                          className={`w-10 h-10 text-sm font-bold border transition-colors ${
                            p === pagination.page
                              ? 'bg-[#f53f85] text-white border-[#f53f85]'
                              : 'border-[#eeeeee] text-black hover:border-[#f53f85] hover:text-[#f53f85]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div onClick={() => setMobileFiltersOpen(false)} className="absolute inset-0 bg-black/55" />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#eeeeee]">
              <h2 className="font-heading text-xl font-bold text-black">Filter Products</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </aside>
        </div>
      )}
    </>
  );
}
