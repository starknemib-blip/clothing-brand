import Notification from '../models/Notification.js';

export function getSocketIO() {
  return globalThis.__mahyamIo || null;
}

export function emitOrderUpdate(enrichedOrder) {
  const io = getSocketIO();
  if (!io || !enrichedOrder) return;
  const orderKey = String(enrichedOrder.orderNumber || '').toUpperCase();
  if (orderKey) {
    io.to(`order:${orderKey}`).emit('order:updated', enrichedOrder);
  }
  const userId = String(enrichedOrder.user?._id || enrichedOrder.user || '');
  if (userId) {
    io.to(`user:${userId}`).emit('order:updated', enrichedOrder);
  }
}

export function emitOrderLocation(enrichedOrder) {
  const io = getSocketIO();
  if (!io || !enrichedOrder) return;
  const orderKey = String(enrichedOrder.orderNumber || '').toUpperCase();
  const payload = {
    orderNumber: orderKey,
    orderStatus: enrichedOrder.orderStatus,
    liveLocation: enrichedOrder.liveLocation,
    routeCheckpoints: enrichedOrder.routeCheckpoints,
    courier: enrichedOrder.courier,
    distanceRemainingKm: enrichedOrder.distanceRemainingKm,
    progressPercent: enrichedOrder.progressPercent,
    trackingHistory: enrichedOrder.trackingHistory,
  };
  if (orderKey) {
    io.to(`order:${orderKey}`).emit('order:location', payload);
  }
  const userId = String(enrichedOrder.user?._id || enrichedOrder.user || '');
  if (userId) {
    io.to(`user:${userId}`).emit('order:location', payload);
  }
}

export async function createAndEmitNotification({
  user = null,
  isBroadcast = false,
  type = 'system',
  title,
  body,
  route = '/shop',
  orderNumber = '',
  couponCode = '',
}) {
  const doc = await Notification.create({
    user: isBroadcast ? null : user,
    isBroadcast: Boolean(isBroadcast),
    type,
    title,
    body,
    route,
    orderNumber,
    couponCode,
  });

  const payload = {
    _id: String(doc._id),
    user: doc.user ? String(doc.user) : null,
    isBroadcast: doc.isBroadcast,
    type: doc.type,
    title: doc.title,
    body: doc.body,
    route: doc.route,
    orderNumber: doc.orderNumber,
    couponCode: doc.couponCode,
    isRead: false,
    createdAt: doc.createdAt,
  };

  const io = getSocketIO();
  if (io) {
    if (doc.isBroadcast) {
      io.emit('notification:new', payload);
    } else if (doc.user) {
      io.to(`user:${String(doc.user)}`).emit('notification:new', payload);
    }
  }

  return payload;
}
