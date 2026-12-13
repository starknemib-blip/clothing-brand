import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Product from '@/server/models/Product';
import Category from '@/server/models/Category';
import Review from '@/server/models/Review';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function GET(request, context) {
  try {
    await connectDB();
    const { id: idOrSlug } = await context.params;

    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: String(idOrSlug).toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name slug tagline').lean();
    if (!product) {
      throw new ApiError('Product not found.', 404);
    }

    const [reviews, related] = await Promise.all([
      Review.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 }).lean(),
      Product.find({
        _id: { $ne: product._id },
        category: product.category?._id || product.category,
        isActive: true,
      })
        .limit(4)
        .populate('category', 'name slug')
        .lean(),
    ]);

    return NextResponse.json({ product, reviews, related });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const updates = await parseJson(request);

    const product = await Product.findById(id);
    if (!product) {
      throw new ApiError('Product not found.', 404);
    }

    if (updates.category) {
      const cat = await Category.findById(updates.category);
      if (cat) updates.categorySlug = cat.slug;
    }

    Object.assign(product, updates);
    await product.save();
    await product.populate('category', 'name slug');
    return NextResponse.json({ product, message: 'Product updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      throw new ApiError('Product not found.', 404);
    }
    await Review.deleteMany({ product: product._id });
    return NextResponse.json({ message: 'Product deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
