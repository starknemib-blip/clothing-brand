import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import '@/server/models/User';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const { orderStatus, trackingNumber, note } = await parseJson(request);

    const order = await Order.findById(id);
    if (!order) throw new ApiError('Order not found.', 404);

    if (orderStatus) {
      order.orderStatus = orderStatus;
      order.trackingHistory.push({
        status: orderStatus,
        note: note || `Order status updated to ${orderStatus}.`,
      });
    }
    if (trackingNumber !== undefined) {
      order.trackingNumber = trackingNumber;
    }

    await order.save();
    await order.populate('user', 'name email phone');
    return NextResponse.json({ order, message: 'Order updated successfully.' });
  } catch (err) {
    return handleApiError(err);
  }
}
