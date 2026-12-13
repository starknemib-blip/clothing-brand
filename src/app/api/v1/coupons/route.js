import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Coupon from '@/server/models/Coupon';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ coupons });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const body = await parseJson(request);

    if (!body.code || !String(body.code).trim()) {
      throw new ApiError('Coupon code is required.', 400);
    }
    if (Number.isNaN(Number(body.discountValue)) || Number(body.discountValue) < 1) {
      throw new ApiError('Valid discount value is required.', 400);
    }
    if (!body.expiresAt) {
      throw new ApiError('Expiry date is required.', 400);
    }

    const coupon = await Coupon.create({
      ...body,
      code: String(body.code).trim().toUpperCase(),
    });
    return NextResponse.json({ coupon, message: 'Coupon created.' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
