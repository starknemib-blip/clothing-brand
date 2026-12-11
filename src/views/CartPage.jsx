'use client';

import { useState } from 'react';
import { Link } from '@/lib/router';
import { Trash2, Minus, Plus, Tag, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { formatINR } from '../api/client';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';

export default function CartPage() {
  const {
    items,
    subtotal,
    coupon,
    discountAmount,
    shippingCharge,
    total,
    updateQuantity,
    updateVariant,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <>
      <SEO title="Shopping Cart" />
      <PageTitle title="Cart" breadcrumb="Cart" />

      <section className="py-16 bg-white">
        <div className="container-xton">
          {items.length === 0 ? (
            <div className="bg-[#f8f8f8] border border-[#eeeeee] py-16 px-6 text-center max-w-xl mx-auto">
              <ShoppingBag className="w-12 h-12 text-[#f53f85] mx-auto mb-3" />
              <h3 className="font-heading text-2xl font-bold text-black">Your cart is currently empty</h3>
              <p className="text-sm text-[#777777] mt-2">
                Explore our newest fashion collections and add items to your cart.
              </p>
              <Link to="/shop" className="default-btn mt-6">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              {/* Xton Cart Table */}
              <div className="overflow-x-auto border border-[#eeeeee]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8f8f8] border-b border-[#eeeeee] text-xs uppercase font-bold text-black">
                      <th className="py-4 px-5">Product</th>
                      <th className="py-4 px-5">Name &amp; Options</th>
                      <th className="py-4 px-5">Unit Price</th>
                      <th className="py-4 px-5">Quantity</th>
                      <th className="py-4 px-5">Total</th>
                      <th className="py-4 px-5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eeeeee]">
                    {items.map((item) => (
                      <tr key={item.key}>
                        <td className="py-4 px-5 w-24">
                          <Link to={`/product/${item.slug}`} className="block w-16 h-20 bg-[#f8f8f8] overflow-hidden">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </Link>
                        </td>
                        <td className="py-4 px-5">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-heading text-base font-bold text-black hover:text-[#f53f85]"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            <select
                              value={item.size}
                              onChange={(e) => updateVariant(item.key, e.target.value, item.color)}
                              className="border border-[#eeeeee] bg-[#f8f8f8] px-2 py-1 text-black"
                            >
                              {(item.sizes || ['XS', 'S', 'M', 'L', 'XL']).map((s) => (
                                <option key={s} value={s}>
                                  Size: {s}
                                </option>
                              ))}
                            </select>
                            {item.colors?.length > 0 && (
                              <select
                                value={item.color}
                                onChange={(e) => updateVariant(item.key, item.size, e.target.value)}
                                className="border border-[#eeeeee] bg-[#f8f8f8] px-2 py-1 text-black"
                              >
                                {item.colors.map((c) => (
                                  <option key={c.name} value={c.name}>
                                    Color: {c.name}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-5 font-semibold text-black">{formatINR(item.price)}</td>
                        <td className="py-4 px-5">
                          <div className="inline-flex items-center bg-[#f8f8f8] border border-[#eeeeee]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="w-8 h-9 flex items-center justify-center hover:text-[#f53f85]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center text-sm font-bold text-black">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="w-8 h-9 flex items-center justify-center hover:text-[#f53f85]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-5 font-bold text-[#f53f85]">
                          {formatINR(item.price * item.quantity)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="text-red-500 hover:text-red-700 p-1"
                            aria-label="Remove"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Coupon & Cart Totals */}
              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <h3 className="font-heading text-xl font-bold text-black">Coupon Code</h3>
                  {coupon ? (
                    <div className="flex items-center justify-between bg-[#f8f8f8] border border-dashed border-[#f53f85] px-4 py-3 text-sm">
                      <span className="flex items-center gap-2 font-bold text-black">
                        <Tag className="w-4 h-4 text-[#f53f85]" /> {coupon.code} applied!
                      </span>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-xs font-bold text-red-600 uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-3">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon code (MAHYAM15 / MAHYAM20)"
                        className="input-xton flex-1"
                      />
                      <button type="submit" disabled={applying} className="optional-btn px-6">
                        Apply Coupon
                      </button>
                    </form>
                  )}
                  <Link to="/shop" className="optional-btn inline-flex">
                    Continue Shopping
                  </Link>
                </div>

                <div className="lg:col-span-6 bg-white border border-[#eeeeee] p-7 shadow-card">
                  <h3 className="font-heading text-2xl font-bold text-black mb-5">Cart Totals</h3>
                  <ul className="divide-y divide-[#eeeeee] border border-[#eeeeee] mb-6 text-[15px]">
                    <li className="flex justify-between px-5 py-3.5">
                      <span className="font-semibold text-black">Subtotal</span>
                      <span className="text-[#777777]">{formatINR(subtotal)}</span>
                    </li>
                    {discountAmount > 0 && (
                      <li className="flex justify-between px-5 py-3.5 text-emerald-700 font-semibold">
                        <span>Discount ({coupon?.code})</span>
                        <span>-{formatINR(discountAmount)}</span>
                      </li>
                    )}
                    <li className="flex justify-between px-5 py-3.5">
                      <span className="font-semibold text-black">Shipping</span>
                      <span className="text-[#777777]">
                        {shippingCharge === 0 ? 'Free Shipping' : formatINR(shippingCharge)}
                      </span>
                    </li>
                    <li className="flex justify-between px-5 py-3.5 bg-[#f8f8f8]">
                      <span className="font-bold text-black">Total</span>
                      <span className="font-heading text-xl font-bold text-[#f53f85]">
                        {formatINR(total)}
                      </span>
                    </li>
                  </ul>
                  <Link to="/checkout" className="default-btn w-full py-3.5">
                    Proceed to Checkout
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
