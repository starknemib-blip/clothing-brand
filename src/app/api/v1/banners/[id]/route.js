import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Banner from '@/server/models/Banner';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const body = await parseJson(request);
    const banner = await Banner.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });
    if (!banner) throw new ApiError('Banner not found.', 404);
    return NextResponse.json({ banner, message: 'Banner updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) throw new ApiError('Banner not found.', 404);
    return NextResponse.json({ message: 'Banner deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
