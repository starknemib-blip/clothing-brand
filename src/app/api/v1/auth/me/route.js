import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import '@/server/models/Product';
import { requireAuth, sanitizeUser } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const user = await User.findById(authUser._id).populate(
      'wishlist',
      'name slug price compareAtPrice discountPercent images categorySlug sizes colors isNewArrival isBestSeller rating stock'
    );
    return NextResponse.json({ user: sanitizeUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}
