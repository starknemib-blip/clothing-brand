import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import { evaluateCoupon, calculateShipping } from '@/server/utils/pricing';
import { handleApiError, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const { code, subtotal } = await parseJson(request);
    const numericSubtotal = Number(subtotal) || 0;
    const { coupon, discountAmount } = await evaluateCoupon(code, numericSubtotal);
    const shippingCharge = calculateShipping(Math.max(0, numericSubtotal - discountAmount));

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
      shippingCharge,
      finalTotal: Math.max(0, numericSubtotal - discountAmount) + shippingCharge,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
