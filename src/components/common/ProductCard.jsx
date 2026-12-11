'use client';

import { useState } from 'react';
import { Link } from '@/lib/router';
import { Heart, Search, Eye, Star, ShoppingCart } from 'lucide-react';
import { formatINR } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';

export default function ProductCard({ product }) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const { isInWishlist, toggleWishlist } = useAuth();
  const { addToCart } = useCart();
  const { openQuickView } = useStore();

  const primaryImg = product.images?.[0]?.url;
  const secondaryImg = product.images?.[1]?.url || primaryImg;
  const wishlisted = isInWishlist(product._id);
  const selectedColor = product.colors?.[selectedColorIdx]?.name || 'Default';
  const stars = Math.round(product.rating || 5);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (product.stock === 0) return;
    addToCart(product, {
      size: product.sizes?.[0] || 'M',
      color: selectedColor,
      quantity: 1,
    });
  };

  return (
    <article className="group relative mb-2">
      {/* Xton .products-image */}
      <div className="relative overflow-hidden bg-[#f5f5f5] aspect-[3/4]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full relative">
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover object-center transition-all duration-700 ${
              secondaryImg !== primaryImg
                ? 'group-hover:opacity-0 group-hover:scale-105'
                : 'group-hover:scale-105'
            }`}
          />
          {secondaryImg && secondaryImg !== primaryImg && (
            <img
              src={secondaryImg}
              alt={`${product.name} hover view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700"
            />
          )}
        </Link>

        {/* Xton Top-Left Badges (.new-tag / .sale-tag) */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.discountPercent > 0 && (
            <span className="bg-[#f53f85] text-white text-[11px] font-bold uppercase px-2.5 py-0.5 leading-5">
              -{product.discountPercent}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-black text-white text-[11px] font-bold uppercase px-2.5 py-0.5 leading-5">
              New!
            </span>
          )}
          {product.isBestSeller && !product.isNewArrival && (
            <span className="bg-emerald-600 text-white text-[11px] font-bold uppercase px-2.5 py-0.5 leading-5">
              Hot
            </span>
          )}
        </div>

        {/* Xton .products-button (Slides in from right with tooltips) */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product._id);
            }}
            aria-label="Add to Wishlist"
            className={`relative group/btn w-9 h-9 bg-white flex items-center justify-center shadow-sm transition-all duration-300 md:opacity-0 md:translate-x-5 md:group-hover:opacity-100 md:group-hover:translate-x-0 ${
              wishlisted
                ? 'text-[#f53f85]'
                : 'text-black hover:bg-[#f53f85] hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
            <span className="pointer-events-none hidden md:block absolute right-[115%] top-1/2 -translate-y-1/2 whitespace-nowrap bg-black text-white text-[11px] font-semibold px-2.5 py-1 opacity-0 group-hover/btn:opacity-100 transition-opacity">
              {wishlisted ? 'Wishlisted' : 'Add to Wishlist'}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product);
            }}
            aria-label="Quick View"
            className="relative group/btn w-9 h-9 bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow-sm transition-all duration-300 delay-75 md:opacity-0 md:translate-x-5 md:group-hover:opacity-100 md:group-hover:translate-x-0"
          >
            <Search className="w-4 h-4" />
            <span className="pointer-events-none hidden md:block absolute right-[115%] top-1/2 -translate-y-1/2 whitespace-nowrap bg-black text-white text-[11px] font-semibold px-2.5 py-1 opacity-0 group-hover/btn:opacity-100 transition-opacity">
              Quick View
            </span>
          </button>

          <Link
            to={`/product/${product.slug}`}
            aria-label="View Details"
            className="relative group/btn w-9 h-9 bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow-sm transition-all duration-300 delay-100 md:opacity-0 md:translate-x-5 md:group-hover:opacity-100 md:group-hover:translate-x-0"
          >
            <Eye className="w-4 h-4" />
            <span className="pointer-events-none hidden md:block absolute right-[115%] top-1/2 -translate-y-1/2 whitespace-nowrap bg-black text-white text-[11px] font-semibold px-2.5 py-1 opacity-0 group-hover/btn:opacity-100 transition-opacity">
              View Details
            </span>
          </Link>
        </div>
      </div>

      {/* Xton .products-content */}
      <div className="mt-4 relative">
        <h3 className="font-heading text-[17.5px] font-semibold text-black leading-snug line-clamp-1">
          <Link
            to={`/product/${product.slug}`}
            className="text-black hover:text-[#f53f85] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        {/* Price / Hover Add-to-Cart Swap + Star Rating (Exact Xton UX) */}
        <div className="mt-2 relative min-h-[26px] flex items-center justify-between gap-2">
          {/* Default Price (fades out on desktop hover to reveal Add to Cart) */}
          <div className="flex items-center gap-2 transition-all duration-300 md:group-hover:opacity-0 md:group-hover:invisible">
            {product.compareAtPrice > product.price && (
              <span className="text-[14px] text-[#999999] line-through font-medium">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            <span className="text-[15px] font-bold text-black">{formatINR(product.price)}</span>
          </div>

          {/* Sliding ADD TO CART link on desktop hover */}
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleQuickAdd}
            className="hidden md:inline-flex items-center gap-1.5 absolute left-0 bottom-0 text-[13.5px] font-bold uppercase text-[#555555] hover:text-[#f53f85] opacity-0 invisible translate-x-4 group-hover:opacity-100 group-hover:visible group-hover:translate-x-0 transition-all duration-300 disabled:opacity-40"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>

          {/* Golden Stars */}
          <div className="flex items-center gap-0.5 text-[#f49f0b] shrink-0">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < stars ? 'fill-[#f49f0b] text-[#f49f0b]' : 'text-[#dddddd]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Color Swatches + Mobile Add to Cart */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(product.colors || []).slice(0, 4).map((c, idx) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-4 h-4 rounded-full p-[1.5px] border transition-all ${
                  selectedColorIdx === idx ? 'border-[#f53f85]' : 'border-[#dddddd]'
                }`}
              >
                <span
                  className="block w-full h-full rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleQuickAdd}
            className="md:hidden text-[12px] font-bold uppercase text-[#f53f85]"
          >
            + Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
