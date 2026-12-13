import Coupon from '../models/Coupon.js';
import { ApiError } from '../lib/api.js';

export const FREE_SHIPPING_THRESHOLD = 4999;
export const STANDARD_SHIPPING_CHARGE = 199;

export function calculateShipping(subtotalAfterDiscount) {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_CHARGE;
}

export async function evaluateCoupon(code, subtotal) {
  if (!code || !String(code).trim()) {
    return { coupon: null, discountAmount: 0 };
  }

  const normalized = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized, isActive: true });
  if (!coupon) {
    throw new ApiError('Coupon code is invalid or inactive.', 400);
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    throw new ApiError('This coupon has expired.', 400);
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError('This coupon has reached its redemption limit.', 400);
  }

  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      `Minimum order value of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} is required for ${coupon.code}.`,
      400
    );
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  } else {
    discountAmount = Math.min(coupon.discountValue, subtotal);
  }

  return { coupon, discountAmount };
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
