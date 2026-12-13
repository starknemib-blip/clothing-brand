import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Review from '@/server/models/Review';
import Product from '@/server/models/Product';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

async function recomputeProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId), isApproved: true } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    rating: stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0,
    numReviews: stats[0] ? stats[0].count : 0,
  });
}

export async function PATCH(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const body = await parseJson(request);

    const review = await Review.findByIdAndUpdate(
      id,
      { isApproved: Boolean(body.isApproved) },
      { new: true }
    );
    if (!review) throw new ApiError('Review not found.', 404);

    await recomputeProductRating(review.product);
    return NextResponse.json({ review, message: 'Review updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;

    const review = await Review.findByIdAndDelete(id);
    if (!review) throw new ApiError('Review not found.', 404);

    await recomputeProductRating(review.product);
    return NextResponse.json({ message: 'Review deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
