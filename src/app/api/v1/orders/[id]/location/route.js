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

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const body = await parseJson(request);

    const order = await Order.findById(id);
    if (!order) throw new ApiError('Order not found.', 404);

    const route = buildRouteCheckpoints(order.shippingAddress || {}, order.orderStatus);
    if (!order.originLocation?.lat) order.originLocation = route.originLocation;
    if (!order.destinationLocation?.lat) order.destinationLocation = route.destinationLocation;
    if (!order.routeCheckpoints?.length) order.routeCheckpoints = route.routeCheckpoints;

    let nextLat = Number(body.lat);
    let nextLng = Number(body.lng);
    let nextAddress = String(body.address || '').trim();
    let nextHub = String(body.hubName || '').trim();
    let nextSpeed = Number(body.speedKmh) || 34;

    if (body.advanceStep) {
      // Advance courier to the next unreached checkpoint (or interpolate closer to destination)
      const checkpoints = order.routeCheckpoints.length ? order.routeCheckpoints : route.routeCheckpoints;
      const nextUnreachedIdx = checkpoints.findIndex((c) => !c.reached);
      if (nextUnreachedIdx >= 0) {
        checkpoints[nextUnreachedIdx].reached = true;
        checkpoints[nextUnreachedIdx].timestamp = new Date();
        const cp = checkpoints[nextUnreachedIdx];
        nextLat = cp.lat;
        nextLng = cp.lng;
        nextAddress = nextAddress || cp.label;
        nextHub = nextHub || cp.label;
        if (cp.status && ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'].includes(cp.status)) {
          order.orderStatus = cp.status;
        }
        order.routeCheckpoints = checkpoints;
      } else {
        const dest = order.destinationLocation || route.destinationLocation;
        nextLat = dest.lat;
        nextLng = dest.lng;
        nextAddress = nextAddress || dest.label;
        nextHub = nextHub || dest.label;
        order.orderStatus = 'Delivered';
        nextSpeed = 0;
      }
    } else if (!nextAddress && (Number.isNaN(nextLat) || Number.isNaN(nextLng))) {
      throw new ApiError('Please enter a location hub or address.', 400);
    }

    if (Number.isNaN(nextLat) || Number.isNaN(nextLng)) {
      nextLat = order.liveLocation?.lat ?? route.defaultLiveLocation.lat;
      nextLng = order.liveLocation?.lng ?? route.defaultLiveLocation.lng;
    }

    if (order.orderStatus === 'Delivered') {
      nextSpeed = 0;
    }

    order.liveLocation = {
      lat: nextLat,
      lng: nextLng,
      address: nextAddress || `GPS (${nextLat.toFixed(4)}, ${nextLng.toFixed(4)})`,
      hubName: nextHub || nextAddress || 'Live Courier GPS',
      speedKmh: nextSpeed,
      heading: Number(body.heading) || 0,
      updatedAt: new Date(),
    };

    const defaultCourier = pickCourierForOrder(order.orderNumber);
    const computedEta =
      body.etaText ||
      (order.orderStatus === 'Delivered'
        ? 'Delivered'
        : order.courier?.etaText || route.etaText);
    order.courier = {
      name: body.courierName || order.courier?.name || defaultCourier.name,
      phone: body.courierPhone || order.courier?.phone || defaultCourier.phone,
      vehicle: body.courierVehicle || order.courier?.vehicle || defaultCourier.vehicle,
      partner: body.courierPartner || order.courier?.partner || defaultCourier.partner,
      etaText: computedEta,
    };

    if (body.note || body.advanceStep) {
      order.trackingHistory.push({
        status: order.orderStatus,
        note: body.note || `Live location updated: ${order.liveLocation.address}`,
        location: order.liveLocation.address,
        lat: nextLat,
        lng: nextLng,
      });
    }

    await order.save();
    await order.populate('user', 'name email phone');

    const enriched = enrichOrderTracking(order);
    emitOrderLocation(enriched);
    emitOrderUpdate(enriched);

    if (body.notifyCustomer !== false && order.user) {
      await createAndEmitNotification({
        user: order.user._id || order.user,
        type: 'order',
        title: `Live Update: ${order.orderNumber}`,
        body: `Your parcel is at ${order.liveLocation.address} (${enriched.distanceRemainingKm} km away).`,
        route: `/track-order?order=${encodeURIComponent(order.orderNumber)}`,
        orderNumber: order.orderNumber,
      }).catch(() => {});
    }

    return NextResponse.json({
      order: enriched,
      message: 'Live GPS location updated and broadcast to customer.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
