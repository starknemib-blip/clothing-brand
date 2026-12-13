import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Review from '@/server/models/Review';
import '@/server/models/Product';
import '@/server/models/User';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const reviews = await Review.find()
      .populate('product', 'name slug images')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ reviews });
  } catch (err) {
    return handleApiError(err);
  }
}
