import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Product from '@/server/models/Product';
import Category from '@/server/models/Category';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';
import { slugify } from '@/server/utils/pricing';

export async function GET(request) {
  try {
    await connectDB();
    const sp = request.nextUrl.searchParams;
    const category = sp.get('category');
    const size = sp.get('size');
    const color = sp.get('color');
    const minPrice = sp.get('minPrice');
    const maxPrice = sp.get('maxPrice');
    const search = sp.get('search');
    const sort = sp.get('sort') || 'newest';
    const isNewArrival = sp.get('isNewArrival');
    const isBestSeller = sp.get('isBestSeller');
    const isTrending = sp.get('isTrending');
    const isFeatured = sp.get('isFeatured');
    const collectionTag = sp.get('collectionTag');
    const page = sp.get('page') || 1;
    const limit = sp.get('limit') || 12;
    const includeInactive = sp.get('includeInactive');

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        filter.categorySlug = String(category).toLowerCase();
      }
    }

    if (size) {
      const sizes = String(size)
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (sizes.length) filter.sizes = { $in: sizes };
    }

    if (color) {
      const colors = String(color)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (colors.length) {
        filter['colors.name'] = { $in: colors.map((c) => new RegExp(`^${c}$`, 'i')) };
      }
    }

    if ((minPrice !== null && minPrice !== '') || (maxPrice !== null && maxPrice !== '')) {
      filter.price = {};
      if (minPrice !== null && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== null && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }

    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (isBestSeller === 'true') filter.isBestSeller = true;
    if (isTrending === 'true') filter.isTrending = true;
    if (isFeatured === 'true') filter.isFeatured = true;
    if (collectionTag) filter.collectionTag = new RegExp(String(collectionTag), 'i');

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { shortDescription: regex },
        { collectionTag: regex },
        { tags: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      popularity: { soldCount: -1, rating: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(60, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, facets] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortQuery)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
            allColors: { $push: '$colors' },
          },
        },
      ]),
    ]);

    const colorMap = new Map();
    if (facets[0]?.allColors) {
      facets[0].allColors.flat().forEach((c) => {
        if (c?.name && !colorMap.has(c.name.toLowerCase())) {
          colorMap.set(c.name.toLowerCase(), { name: c.name, hex: c.hex });
        }
      });
    }

    return NextResponse.json({
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
      facets: {
        minPrice: facets[0]?.minPrice || 0,
        maxPrice: facets[0]?.maxPrice || 50000,
        colors: Array.from(colorMap.values()),
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);
    const data = await parseJson(request);

    if (!data.name || !String(data.name).trim()) {
      throw new ApiError('Product name is required.', 400);
    }
    if (data.price === undefined || Number.isNaN(Number(data.price)) || Number(data.price) < 0) {
      throw new ApiError('Valid price is required.', 400);
    }
    if (!data.category) {
      throw new ApiError('Category is required.', 400);
    }
    if (!data.description || !String(data.description).trim()) {
      throw new ApiError('Description is required.', 400);
    }

    const categoryDoc = await Category.findById(data.category);
    if (!categoryDoc) {
      throw new ApiError('Valid category is required.', 400);
    }

    data.categorySlug = categoryDoc.slug;
    data.slug = data.slug ? slugify(data.slug) : `${slugify(data.name)}-${Date.now().toString(36)}`;
    if (!data.sku) {
      data.sku = `MA-${Date.now().toString(36).toUpperCase()}`;
    }

    const product = await Product.create(data);
    await product.populate('category', 'name slug');
    return NextResponse.json({ product, message: 'Product created.' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
