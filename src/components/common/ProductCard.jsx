'use client';

import Link from 'next/link';
import { Heart, Plus } from 'lucide-react';
import { formatINR } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useAuth();
  const { addToCart } = useCart();

  const primaryImg = product.images?.[0]?.url;
  const secondaryImg = product.images?.[1]?.url || primaryImg;
  const wishlisted = isInWishlist(product._id);
  const defaultColor = product.colors?.[0]?.name || 'Default';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product, {
      size: product.sizes?.[0] || 'M',
      color: defaultColor,
      quantity: 1,
    });
  };

  return (
    <article className="group flex flex-col bg-white">
      {/* Minimalist Rounded Warm Sand Image Frame (Matches Mockup) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#F6F4F0] aspect-[4/5]">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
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
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700"
            />
          )}
        </Link>

        {/* Subtle Minimal Badge */}
        {(product.discountPercent > 0 || product.isNewArrival) && (
          <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none flex gap-1">
            {product.discountPercent > 0 ? (
              <span className="rounded-full bg-black text-white text-[10px] font-semibold px-2.5 py-0.5">
                -{product.discountPercent}%
              </span>
            ) : (
              <span className="rounded-full bg-white/95 text-black text-[10px] font-semibold px-2.5 py-0.5 shadow-sm">
                New
              </span>
            )}
          </div>
        )}

        {/* Minimal Wishlist Circle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            wishlisted
              ? 'bg-black text-white'
              : 'bg-white/90 text-black hover:bg-black hover:text-white shadow-sm'
          }`}
        >
          <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.8} />
        </button>
      </div>

      {/* Minimal Product Info + Circular Black '+' Quick-Add Button */}
      <div className="pt-3 px-0.5 flex flex-col flex-1 justify-between">
        <Link
          href={`/product/${product.slug}`}
          className="text-[13.5px] sm:text-[14.5px] font-medium text-black hover:text-[#6E6962] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="text-[14.5px] sm:text-[15.5px] font-bold text-black">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-[11.5px] text-[#9E9890] line-through font-normal truncate">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to bag`}
            className="w-8 h-8 rounded-full bg-black text-white hover:bg-[#2A2A2A] active:scale-95 flex items-center justify-center transition-all shrink-0 disabled:opacity-35"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </article>
  );
}
