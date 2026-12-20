import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import '@/server/models/User';
import { requireAdmin } from '@/server/lib/auth';
import { enrichOrderTracking } from '@/server/utils/tracking';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const status = request.nextUrl.searchParams.get('status');
    const search = request.nextUrl.searchParams.get('search');
    const filter = {};
    if (status && status !== 'all') filter.orderStatus = status;
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ orderNumber: regex }, { 'shippingAddress.fullName': regex }];
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders: orders.map(enrichOrderTracking) });
  } catch (err) {
    return handleApiError(err);
  }
}
