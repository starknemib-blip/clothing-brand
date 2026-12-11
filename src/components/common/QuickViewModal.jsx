'use client';

import { useState, useEffect } from 'react';
import { Link } from '@/lib/router';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingCart, Star, Minus, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../api/client';

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView } = useStore();
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || 'M');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || 'Default');
      setQuantity(1);
    }
  }, [quickViewProduct]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQuickView}
            className="absolute inset-0 bg-black/60"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="relative bg-white w-full max-w-[880px] max-h-[90vh] overflow-y-auto p-6 sm:p-10 shadow-luxury grid grid-cols-1 md:grid-cols-12 gap-8 z-10"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close"
              className="absolute top-0 right-0 w-9 h-9 flex items-center justify-center text-black hover:bg-red-600 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="md:col-span-6 bg-[#f8f8f8] overflow-hidden">
              <img
                src={quickViewProduct.images?.[0]?.url}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover aspect-[3/4]"
              />
            </div>

            <div className="md:col-span-6 flex flex-col justify-center">
              <h3 className="font-heading text-[22px] font-bold text-black">
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={closeQuickView}
                  className="hover:text-[#f53f85]"
                >
                  {quickViewProduct.name}
                </Link>
              </h3>

              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="text-[16px] font-bold text-[#f53f85]">
                  {formatINR(quickViewProduct.price)}
                </span>
                {quickViewProduct.compareAtPrice > quickViewProduct.price && (
                  <span className="text-[15px] text-[#828893] line-through">
                    {formatINR(quickViewProduct.compareAtPrice)}
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center gap-2">
                <div className="flex text-[#ffba0a]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(quickViewProduct.rating || 5)
                          ? 'fill-[#ffba0a]'
                          : 'text-[#dddddd]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-black border-b border-black">
                  {quickViewProduct.numReviews || 3} reviews
                </span>
              </div>

              <ul className="mt-4 space-y-1.5 text-[14.5px]">
                <li>
                  <span className="text-[#777777]">Vendor: </span>
                  <strong className="text-black">MAHYAM</strong>
                </li>
                <li>
                  <span className="text-[#777777]">Availability: </span>
                  <strong className="text-black">
                    {quickViewProduct.stock > 0
                      ? `In stock (${quickViewProduct.stock} items)`
                      : 'Out of stock'}
                  </strong>
                </li>
                <li>
                  <span className="text-[#777777]">Products Type: </span>
                  <strong className="text-black">
                    {quickViewProduct.category?.name || 'Apparel'}
                  </strong>
                </li>
              </ul>

              {quickViewProduct.colors?.length > 0 && (
                <div className="mt-4">
                  <span className="block text-[15px] font-semibold text-black mb-2">
                    Color: <span className="text-[#777777] font-normal">{selectedColor}</span>
                  </span>
                  <div className="flex gap-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        className={`w-7 h-7 p-[2px] border transition-all ${
                          selectedColor === c.name ? 'border-[#f53f85]' : 'border-[#dddddd]'
                        }`}
                      >
                        <span
                          className="block w-full h-full"
                          style={{ backgroundColor: c.hex }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4">
                <span className="block text-[15px] font-semibold text-black mb-2">Size:</span>
                <div className="flex flex-wrap gap-2">
                  {(quickViewProduct.sizes || ['XS', 'S', 'M', 'L', 'XL']).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`w-10 h-9 text-xs font-bold border transition-colors ${
                        selectedSize === sz
                          ? 'border-[#f53f85] text-[#f53f85]'
                          : 'border-[#eeeeee] text-[#777777] hover:border-black hover:text-black'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="flex items-center bg-[#f8f8f8] h-11">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center hover:text-[#f53f85]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-black">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(quickViewProduct.stock || 10, q + 1))}
                    className="w-10 h-full flex items-center justify-center hover:text-[#f53f85]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={quickViewProduct.stock === 0}
                  onClick={() => {
                    addToCart(quickViewProduct, {
                      size: selectedSize,
                      color: selectedColor,
                      quantity,
                    });
                    closeQuickView();
                  }}
                  className="default-btn flex-1 h-11"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>
              </div>

              <Link
                to={`/product/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="mt-5 inline-block text-sm font-semibold text-black border-b border-black hover:text-[#f53f85] hover:border-[#f53f85] self-start"
              >
                View Full Product Details
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
