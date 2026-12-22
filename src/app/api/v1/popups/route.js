import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import OfferPopup from '@/server/models/OfferPopup';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

async function ensureDefaultOfferPopup() {
  const count = await OfferPopup.countDocuments();
  if (count > 0) return;

  await OfferPopup.create({
    title: 'Unlock 20% Off Our Seasonal Couture Edit',
    subtitle:
      'Shop mulberry silk dresses, tailored wool blazers, and everyday linen essentials with instant savings at checkout.',
    badge: 'APP & STORE EXCLUSIVE',
    discountText: 'FLAT 20% OFF',
    imageUrl:
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=85',
    couponCode: 'MAHYAM20',
    ctaText: 'Claim Offer Now',
    ctaLink: '/shop?isFeatured=true',
    targetAudience: 'all',
    displayFrequency: 'once_per_session',
    delaySeconds: 2,
    priority: 10,
    isActive: true,
  });
}

export async function GET(request) {
  try {
    await connectDB();
    await ensureDefaultOfferPopup();

    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform'); // 'mobile_app' | 'web'

    const filter = { isActive: true };
    if (platform === 'mobile_app' || platform === 'web') {
      filter.targetAudience = { $in: ['all', platform] };
    }

    const popups = await OfferPopup.find(filter)
      .sort({ priority: -1, updatedAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      popups,
      activePopup: popups[0] || null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const body = await parseJson(request);
    if (!body?.title?.trim()) {
      throw new ApiError('Offer popup title is required.', 400);
    }

    const popup = await OfferPopup.create({
      title: body.title.trim(),
      subtitle: (body.subtitle || '').trim(),
      badge: (body.badge || 'EXCLUSIVE OFFER').trim(),
      discountText: (body.discountText || '').trim(),
      imageUrl: (body.imageUrl || '').trim(),
      couponCode: (body.couponCode || '').trim().toUpperCase(),
      ctaText: (body.ctaText || 'Shop Offer Now').trim(),
      ctaLink: (body.ctaLink || '/shop').trim(),
      targetAudience: ['all', 'mobile_app', 'web'].includes(body.targetAudience)
        ? body.targetAudience
        : 'all',
      displayFrequency: ['once_per_session', 'once_per_day', 'every_visit'].includes(
        body.displayFrequency
      )
        ? body.displayFrequency
        : 'once_per_session',
      delaySeconds: Math.min(30, Math.max(0, Number(body.delaySeconds) || 2)),
      priority: Number(body.priority) || 0,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    return NextResponse.json({ popup, message: 'Offer popup card created!' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
