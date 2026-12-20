import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import { enrichOrderTracking } from '@/server/utils/tracking';
import { ApiError, handleApiError } from '@/server/lib/api';

export async function GET(request, context) {
  try {
    await connectDB();
    const { orderNumber } = await context.params;
    const order = await Order.findOne({
      orderNumber: String(orderNumber).trim().toUpperCase(),
    })
      .select(
        'orderNumber user items subtotal discountAmount shippingCharge totalAmount paymentStatus orderStatus trackingNumber trackingHistory originLocation destinationLocation liveLocation routeCheckpoints courier createdAt updatedAt shippingAddress.city shippingAddress.state shippingAddress.line1 shippingAddress.postalCode'
      )
      .lean();

    if (!order) {
      throw new ApiError('No order found with that order number.', 404);
    }

    const enriched = enrichOrderTracking(order);
    // Avoid leaking user ObjectId publicly
    delete enriched.user;

    return NextResponse.json({ order: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}
