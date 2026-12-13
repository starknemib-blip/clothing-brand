import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Product from '@/server/models/Product';
import Review from '@/server/models/Review';
import Order from '@/server/models/Order';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

async function recomputeProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId), isApproved: true } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const rating = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats[0] ? stats[0].count : 0;
  await Product.findByIdAndUpdate(productId, { rating, numReviews });
}

export async function POST(request, context) {
  try {
    await connectDB();
    const user = await requireAuth(request);
    const { id } = await context.params;
    const { rating, title, comment } = await parseJson(request);

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      throw new ApiError('Rating must be between 1 and 5.', 400);
    }
    if (!comment || String(comment).trim().length < 4) {
      throw new ApiError('Please write a review comment.', 400);
    }

    const product = await Product.findById(id);
    if (!product) {
      throw new ApiError('Product not found.', 404);
    }

    const hasPurchased = await Order.exists({
      user: user._id,
      paymentStatus: 'Paid',
      'items.product': product._id,
    });

    let review = await Review.findOne({ product: product._id, user: user._id });
    if (review) {
      review.rating = numRating;
      review.title = title || '';
      review.comment = String(comment).trim();
      review.isVerifiedPurchase = Boolean(hasPurchased);
      await review.save();
    } else {
      review = await Review.create({
        product: product._id,
        user: user._id,
        userName: user.name,
        rating: numRating,
        title: title || '',
        comment: String(comment).trim(),
        isVerifiedPurchase: Boolean(hasPurchased),
      });
    }

    await recomputeProductRating(product._id);
    const updatedProduct = await Product.findById(product._id).select('rating numReviews');

    return NextResponse.json(
      {
        review,
        rating: updatedProduct.rating,
        numReviews: updatedProduct.numReviews,
        message: 'Thank you for sharing your review.',
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
