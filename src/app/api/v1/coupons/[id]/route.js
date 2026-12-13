import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Coupon from '@/server/models/Coupon';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const updates = await parseJson(request);

    if (updates.code) updates.code = String(updates.code).trim().toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!coupon) throw new ApiError('Coupon not found.', 404);
    return NextResponse.json({ coupon, message: 'Coupon updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) throw new ApiError('Coupon not found.', 404);
    return NextResponse.json({ message: 'Coupon deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
