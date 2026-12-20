import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import { requireAuth } from '@/server/lib/auth';
import { enrichOrderTracking } from '@/server/utils/tracking';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    const user = await requireAuth(request);
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders: orders.map(enrichOrderTracking) });
  } catch (err) {
    return handleApiError(err);
  }
}
