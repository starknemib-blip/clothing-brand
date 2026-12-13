import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Banner from '@/server/models/Banner';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError, parseJson } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    const placement = request.nextUrl.searchParams.get('placement');
    const filter = { isActive: true };
    if (placement) filter.placement = placement;
    const banners = await Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ banners });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const body = await parseJson(request);
    const banner = await Banner.create(body);
    return NextResponse.json({ banner, message: 'Banner created.' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
