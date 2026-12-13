import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import { ApiError, handleApiError } from '@/server/lib/api';

export async function GET(request, context) {
  try {
    await connectDB();
    const { orderNumber } = await context.params;
    const order = await Order.findOne({
      orderNumber: String(orderNumber).trim().toUpperCase(),
    })
      .select(
        'orderNumber items subtotal discountAmount shippingCharge totalAmount paymentStatus orderStatus trackingNumber trackingHistory createdAt shippingAddress.city shippingAddress.state'
      )
      .lean();

    if (!order) {
      throw new ApiError('No order found with that order number.', 404);
    }
    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
