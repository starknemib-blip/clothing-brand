import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Category from '@/server/models/Category';
import Product from '@/server/models/Product';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { slugify } from '@/server/utils/pricing';

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));
    return NextResponse.json({ categories: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { name, slug, tagline, description, image, isFeatured, displayOrder } = await parseJson(request);

    if (!name || !String(name).trim()) {
      throw new ApiError('Category name is required.', 400);
    }

    const category = await Category.create({
      name: String(name).trim(),
      slug: slug ? slugify(slug) : slugify(name),
      tagline: tagline || '',
      description: description || '',
      image: image || '',
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : true,
      displayOrder: Number(displayOrder) || 0,
    });
    return NextResponse.json({ category, message: 'Category created.' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
