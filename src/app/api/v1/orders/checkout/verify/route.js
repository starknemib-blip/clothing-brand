import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import Product from '@/server/models/Product';
import Coupon from '@/server/models/Coupon';
import { verifyRazorpaySignature } from '@/server/config/razorpay';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { buildRouteCheckpoints, enrichOrderTracking, pickCourierForOrder } from '@/server/utils/tracking';
import { createAndEmitNotification, emitOrderUpdate } from '@/server/lib/realtime';

export async function POST(request) {
  try {
    await connectDB();
    const user = await requireAuth(request);
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await parseJson(request);

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new ApiError('Missing Razorpay verification parameters.', 400);
    }

    const order = await Order.findById(orderId);
    if (!order) {
      throw new ApiError('Order not found.', 404);
    }

    if (String(order.user) !== String(user._id) && user.role !== 'admin') {
      throw new ApiError('Not authorized to verify this order.', 403);
    }

    if (order.paymentStatus === 'Paid') {
      return NextResponse.json({ verified: true, order, message: 'Payment already verified.' });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      throw new ApiError('Razorpay order mismatch.', 400);
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValid) {
      order.paymentStatus = 'Failed';
      order.trackingHistory.push({
        status: 'Payment Failed',
        note: 'Payment signature verification failed.',
      });
      await order.save();
      return NextResponse.json(
        {
          verified: false,
          message: 'Payment signature verification failed. Order was not confirmed.',
        },
        { status: 400 }
      );
    }

    const route = buildRouteCheckpoints(order.shippingAddress || {}, 'Confirmed');
    const defaultCourier = pickCourierForOrder(order.orderNumber);

    order.paymentStatus = 'Paid';
    order.orderStatus = 'Confirmed';
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paidAt = new Date();
    order.trackingNumber = `TRK${order.orderNumber.replace(/[^A-Z0-9]/g, '')}`;
    order.originLocation = route.originLocation;
    order.destinationLocation = route.destinationLocation;
    order.routeCheckpoints = route.routeCheckpoints;
    order.liveLocation = route.defaultLiveLocation;
    order.courier = { ...defaultCourier, etaText: route.etaText };
    order.trackingHistory.push({
      status: 'Confirmed',
      note: `Payment verified via Razorpay (${razorpay_payment_id}). Preparing your atelier parcel.`,
      location: route.originLocation.label,
      lat: route.originLocation.lat,
      lng: route.originLocation.lng,
    });
    await order.save();

    const enriched = enrichOrderTracking(order);
    emitOrderUpdate(enriched);

    await createAndEmitNotification({
      user: order.user,
      type: 'order',
      title: `Order ${order.orderNumber} Confirmed!`,
      body: 'Payment verified! Our Mumbai atelier is preparing your parcel. Tap to track live location.',
      route: `/track-order?order=${encodeURIComponent(order.orderNumber)}`,
      orderNumber: order.orderNumber,
    }).catch(() => {});

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      });
    }

    if (order.couponCode) {
      await Coupon.findOneAndUpdate({ code: order.couponCode }, { $inc: { usedCount: 1 } });
    }

    return NextResponse.json({
      verified: true,
      order,
      message: 'Payment verified and order confirmed.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
