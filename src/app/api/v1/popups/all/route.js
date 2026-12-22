import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import OfferPopup from '@/server/models/OfferPopup';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const count = await OfferPopup.countDocuments();
    if (count === 0) {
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

    const popups = await OfferPopup.find().sort({ priority: -1, updatedAt: -1 }).lean();
    return NextResponse.json({ popups });
  } catch (err) {
    return handleApiError(err);
  }
}
