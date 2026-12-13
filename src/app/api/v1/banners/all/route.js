import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Banner from '@/server/models/Banner';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const banners = await Banner.find().sort({ placement: 1, sortOrder: 1 }).lean();
    return NextResponse.json({ banners });
  } catch (err) {
    return handleApiError(err);
  }
}
