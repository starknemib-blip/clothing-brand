import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Notification from '@/server/models/Notification';
import { handleApiError } from '@/server/lib/api';

function extractOptionalUserId(request) {
  try {
    let token = null;
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      token = request.cookies?.get('token')?.value || null;
    }
    if (!token) return null;
    const secret = process.env.JWT_SECRET || 'mahyam_dev_secret_change_in_production';
    const decoded = jwt.verify(token, secret);
    return decoded?.id || null;
  } catch {
    return null;
  }
}

async function ensureDefaultOfferNotifications() {
  const count = await Notification.countDocuments({ isBroadcast: true });
  if (count > 0) return;

  await Notification.insertMany([
    {
      isBroadcast: true,
      type: 'onboarding',
      title: 'Welcome to MAHYAM Mobile',
      body: 'Enjoy 15% off your first order above ₹4,999 with code MAHYAM15.',
      route: '/shop?isNewArrival=true',
      couponCode: 'MAHYAM15',
    },
    {
      isBroadcast: true,
      type: 'offer',
      title: 'Private Archive Event — 20% Off',
      body: 'Unlock 20% off our Autumn/Winter Silk & Cashmere collection on orders above ₹9,999.',
      route: '/shop?isFeatured=true',
      couponCode: 'MAHYAM20',
    },
    {
      isBroadcast: true,
      type: 'order',
      title: 'Live GPS Order Tracking Now Live',
      body: 'Watch your MAHYAM parcel move in real time from our Mumbai atelier to your doorstep.',
      route: '/track-order?order=MA-261129-6104',
      orderNumber: 'MA-261129-6104',
    },
  ]);
}

export async function GET(request) {
  try {
    await connectDB();
    await ensureDefaultOfferNotifications();

    const userId = extractOptionalUserId(request);
    const filter = userId
      ? { $or: [{ isBroadcast: true }, { user: userId }] }
      : { isBroadcast: true };

    const docs = await Notification.find(filter).sort({ createdAt: -1 }).limit(30).lean();

    const notifications = docs.map((n) => ({
      _id: String(n._id),
      type: n.type,
      title: n.title,
      body: n.body,
      route: n.route || '/shop',
      orderNumber: n.orderNumber || '',
      couponCode: n.couponCode || '',
      isBroadcast: Boolean(n.isBroadcast),
      isRead: userId ? (n.readBy || []).some((id) => String(id) === String(userId)) : false,
      createdAt: n.createdAt,
    }));

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    return handleApiError(err);
  }
}
