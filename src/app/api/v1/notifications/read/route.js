import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Notification from '@/server/models/Notification';
import { requireAuth } from '@/server/lib/auth';
import { handleApiError, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const user = await requireAuth(request);
    const body = await parseJson(request).catch(() => ({}));

    if (body?.id) {
      await Notification.findByIdAndUpdate(body.id, {
        $addToSet: { readBy: user._id },
      });
    } else {
      await Notification.updateMany(
        { $or: [{ isBroadcast: true }, { user: user._id }] },
        { $addToSet: { readBy: user._id } }
      );
    }

    return NextResponse.json({ message: 'Notifications marked as read.' });
  } catch (err) {
    return handleApiError(err);
  }
}
