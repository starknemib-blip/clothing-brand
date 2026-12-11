'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

const CartContext = createContext(null);
const CART_KEY = 'ma_cart_v1';
const FREE_SHIPPING_THRESHOLD = 4999;
const SHIPPING_FEE = 199;

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [cartReady, setCartReady] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore corrupt cart cache
    }
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, cartReady]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  // Recalculate discount if coupon is active and subtotal changes
  useEffect(() => {
    if (!coupon) {
      setDiscountAmount(0);
      return;
    }
    if (subtotal === 0) {
      setCoupon(null);
      setDiscountAmount(0);
      return;
    }
    api
      .post('/coupons/validate', { code: coupon.code, subtotal })
      .then(({ data }) => {
        setDiscountAmount(data.discountAmount);
      })
      .catch(() => {
        setCoupon(null);
        setDiscountAmount(0);
      });
  }, [subtotal, coupon?.code]);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCharge =
    discountedSubtotal === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;
  const total = discountedSubtotal + shippingCharge;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);

  const addToCart = (product, options = {}) => {
    const size = options.size || product.sizes?.[0] || 'M';
    const color = options.color || product.colors?.[0]?.name || 'Default';
    const quantity = Math.max(1, Number(options.quantity) || 1);
    const key = `${product._id}__${size}__${color}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(product.stock || 20, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice || 0,
          image: product.images?.[0]?.url || '',
          size,
          color,
          sizes: product.sizes || ['S', 'M', 'L'],
          colors: product.colors || [],
          stock: product.stock || 20,
          quantity,
        },
      ];
    });

    toast.success(`${product.name} added to bag`);
    if (options.openDrawer !== false) {
      setDrawerOpen(true);
    }
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
    toast('Removed from bag', { icon: '🛍️' });
  };

  const updateQuantity = (key, quantity) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.stock || 20, quantity) } : i))
    );
  };

  const updateVariant = (oldKey, newSize, newColor) => {
    setItems((prev) => {
      const target = prev.find((i) => i.key === oldKey);
      if (!target) return prev;
      const newKey = `${target.productId}__${newSize}__${newColor}`;
      if (newKey === oldKey) return prev;
      const existing = prev.find((i) => i.key === newKey);
      if (existing) {
        return prev
          .filter((i) => i.key !== oldKey)
          .map((i) =>
            i.key === newKey ? { ...i, quantity: i.quantity + target.quantity } : i
          );
      }
      return prev.map((i) =>
        i.key === oldKey ? { ...i, key: newKey, size: newSize, color: newColor } : i
      );
    });
  };

  const applyCoupon = async (code) => {
    const { data } = await api.post('/coupons/validate', { code, subtotal });
    setCoupon(data.coupon);
    setDiscountAmount(data.discountAmount);
    toast.success(`Privilege code ${data.coupon.code} applied`);
    return data;
  };

  const removeCoupon = () => {
    setCoupon(null);
    setDiscountAmount(0);
    toast('Coupon removed');
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    setDiscountAmount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        coupon,
        discountAmount,
        shippingCharge,
        total,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        freeShippingRemaining,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateVariant,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
