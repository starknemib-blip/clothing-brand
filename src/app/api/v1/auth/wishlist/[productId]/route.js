import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import Product from '@/server/models/Product';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError } from '@/server/lib/api';

export async function POST(request, context) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const { productId } = await context.params;

    const product = await Product.findById(productId);
    if (!product) {
      throw new ApiError('Product not found.', 404);
    }

    const user = await User.findById(authUser._id);
    const exists = user.wishlist.some((id) => String(id) === String(productId));
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => String(id) !== String(productId));
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    await user.populate(
      'wishlist',
      'name slug price compareAtPrice discountPercent images categorySlug sizes colors isNewArrival isBestSeller rating stock'
    );

    return NextResponse.json({
      inWishlist: !exists,
      wishlist: user.wishlist,
      message: exists ? 'Removed from wishlist.' : 'Added to wishlist.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
