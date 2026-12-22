'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../api/client';

export default function CartDrawer() {
  const {
    items,
    subtotal,
    freeShippingRemaining,
    freeShippingThreshold,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
            className="relative w-full max-w-[420px] bg-white h-full flex flex-col shadow-luxury z-10"
            style={{
              paddingTop: 'var(--app-safe-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#eeeeee] flex items-center justify-between">
              <h3 className="font-heading text-[20px] font-bold text-black">
                My Cart ({items.length})
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close cart"
                className="w-8 h-8 flex items-center justify-center text-black hover:bg-[#f53f85] hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Shipping Bar */}
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#f8f8f8] border-b border-[#eeeeee]">
                <p className="text-xs text-black font-medium mb-2">
                  {freeShippingRemaining === 0 ? (
                    <>You unlocked <strong className="text-[#f53f85]">Free Express Shipping!</strong></>
                  ) : (
                    <>
                      Add <strong className="text-[#f53f85]">{formatINR(freeShippingRemaining)}</strong> more for Free Shipping
                    </>
                  )}
                </p>
                <div className="h-1.5 bg-[#e5e5e5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#f53f85] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-dashed divide-[#eeeeee]">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-[#dddddd] mb-3" />
                  <h4 className="font-heading text-xl font-bold text-black">Your cart is empty</h4>
                  <p className="text-sm text-[#777777] mt-1.5">
                    Add your favorite styles to begin shopping.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="default-btn mt-5"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.key} className="py-4 flex gap-4 items-center">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="w-[74px] h-[94px] bg-[#f8f8f8] shrink-0 overflow-hidden"
                    >
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="font-heading text-[15px] font-bold text-black hover:text-[#f53f85] line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="text-[#999999] hover:text-red-600 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#777777] mt-0.5">
                        {item.color} / {item.size}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center bg-[#f8f8f8] border border-[#eeeeee]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center hover:text-[#f53f85]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-black">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center hover:text-[#f53f85]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-black">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#eeeeee] bg-[#f8f8f8] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-base font-bold text-black uppercase">
                    Subtotal
                  </span>
                  <span className="font-heading text-xl font-bold text-[#f53f85]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="space-y-2.5">
                  <Link
                    href="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="default-btn w-full py-3"
                  >
                    Proceed to Checkout
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="optional-btn w-full py-3"
                  >
                    View Shopping Cart
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
