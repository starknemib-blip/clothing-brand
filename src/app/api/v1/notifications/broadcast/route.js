import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { createAndEmitNotification } from '@/server/lib/realtime';

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { title, body, type = 'offer', route = '/shop', couponCode = '' } = await parseJson(request);

    if (!title || !String(title).trim()) {
      throw new ApiError('Notification title is required.', 400);
    }
    if (!body || !String(body).trim()) {
      throw new ApiError('Notification message body is required.', 400);
    }

    const allowedTypes = ['onboarding', 'order', 'offer', 'system'];
    const safeType = allowedTypes.includes(type) ? type : 'offer';

    const notification = await createAndEmitNotification({
      isBroadcast: true,
      type: safeType,
      title: String(title).trim(),
      body: String(body).trim(),
      route: String(route || '/shop').trim(),
      couponCode: String(couponCode || '').trim().toUpperCase(),
    });

    return NextResponse.json(
      { notification, message: 'Live notification broadcast sent to all mobile & web users!' },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
