import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import '@/server/models/User';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError } from '@/server/lib/api';

export async function GET(request, context) {
  try {
    await connectDB();
    const user = await requireAuth(request);
    const { id } = await context.params;

    const order = await Order.findById(id).populate('user', 'name email phone').lean();
    if (!order) throw new ApiError('Order not found.', 404);
    if (String(order.user?._id || order.user) !== String(user._id) && user.role !== 'admin') {
      throw new ApiError('Not authorized to view this order.', 403);
    }
    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
