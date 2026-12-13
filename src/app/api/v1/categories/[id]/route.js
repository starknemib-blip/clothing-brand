import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Category from '@/server/models/Category';
import Product from '@/server/models/Product';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { slugify } from '@/server/utils/pricing';

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const updates = await parseJson(request);

    if (updates.slug) updates.slug = slugify(updates.slug);
    const category = await Category.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!category) throw new ApiError('Category not found.', 404);
    return NextResponse.json({ category, message: 'Category updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;

    const inUse = await Product.countDocuments({ category: id });
    if (inUse > 0) {
      throw new ApiError(
        `Cannot delete category with ${inUse} linked product(s). Reassign them first.`,
        400
      );
    }
    const category = await Category.findByIdAndDelete(id);
    if (!category) throw new ApiError('Category not found.', 404);
    return NextResponse.json({ message: 'Category deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
