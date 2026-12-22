import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import '@/server/models/User';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { buildRouteCheckpoints, enrichOrderTracking, pickCourierForOrder } from '@/server/utils/tracking';
import {
  createAndEmitNotification,
  emitOrderLocation,
  emitOrderUpdate,
} from '@/server/lib/realtime';

const STATUS_NOTIF_COPY = {
  Confirmed: (num) => ({
    title: `Order ${num} Confirmed`,
    body: 'Our atelier has confirmed your order and started preparing your garments.',
  }),
  Processing: (num) => ({
    title: `Preparing Order ${num}`,
    body: 'Your garments are being hand-pressed and packed in our signature linen case.',
  }),
  Shipped: (num) => ({
    title: `Order ${num} Shipped!`,
    body: 'Your parcel has left our Mumbai atelier and is on the way. Tap to track live updates.',
  }),
  'Out for Delivery': (num) => ({
    title: `Out for Delivery — ${num}`,
    body: 'Our courier is nearby with your MAHYAM parcel! Tap to view live delivery status.',
  }),
  Delivered: (num) => ({
    title: `Delivered — ${num}`,
    body: 'Your MAHYAM parcel has been delivered. Enjoy your new pieces!',
  }),
  Cancelled: (num) => ({
    title: `Order ${num} Cancelled`,
    body: 'Your order status has been updated to Cancelled. Contact concierge for assistance.',
  }),
};

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const { orderStatus, trackingNumber, note, locationLabel } = await parseJson(request);

    const order = await Order.findById(id);
    if (!order) throw new ApiError('Order not found.', 404);

    if (orderStatus) {
      order.orderStatus = orderStatus;
      const route = buildRouteCheckpoints(order.shippingAddress || {}, orderStatus);
      order.originLocation = route.originLocation;
      order.destinationLocation = route.destinationLocation;
      order.routeCheckpoints = route.routeCheckpoints;
      order.liveLocation = {
        ...route.defaultLiveLocation,
        address: locationLabel || route.defaultLiveLocation.address,
        hubName: locationLabel || route.defaultLiveLocation.hubName,
        updatedAt: new Date(),
      };

      const defaultCourier = pickCourierForOrder(order.orderNumber);
      order.courier = {
        name: order.courier?.name || defaultCourier.name,
        phone: order.courier?.phone || defaultCourier.phone,
        vehicle: order.courier?.vehicle || defaultCourier.vehicle,
        partner: order.courier?.partner || defaultCourier.partner,
        etaText: route.etaText,
      };

      order.trackingHistory.push({
        status: orderStatus,
        note: note || `Order status updated to ${orderStatus}.`,
        location: order.liveLocation.address,
        lat: order.liveLocation.lat,
        lng: order.liveLocation.lng,
      });
    }

    if (trackingNumber !== undefined) {
      order.trackingNumber = trackingNumber;
    }

    await order.save();
    await order.populate('user', 'name email phone');

    const enriched = enrichOrderTracking(order);
    emitOrderUpdate(enriched);
    emitOrderLocation(enriched);

    if (orderStatus && order.user) {
      const copyFn = STATUS_NOTIF_COPY[orderStatus];
      const copy = copyFn
        ? copyFn(order.orderNumber)
        : {
            title: `Order ${order.orderNumber}: ${orderStatus}`,
            body: note || `Your order status is now ${orderStatus}.`,
          };
      await createAndEmitNotification({
        user: order.user._id || order.user,
        type: 'order',
        title: copy.title,
        body: note ? `${copy.body} (${note})` : copy.body,
        route: `/track-order?order=${encodeURIComponent(order.orderNumber)}`,
        orderNumber: order.orderNumber,
      }).catch(() => {});
    }

    return NextResponse.json({ order: enriched, message: 'Order updated & live tracking synced.' });
  } catch (err) {
    return handleApiError(err);
  }
}
