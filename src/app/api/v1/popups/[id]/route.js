import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import OfferPopup from '@/server/models/OfferPopup';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;
    const body = await parseJson(request);

    const allowed = [
      'title',
      'subtitle',
      'badge',
      'discountText',
      'imageUrl',
      'couponCode',
      'ctaText',
      'ctaLink',
      'targetAudience',
      'displayFrequency',
      'delaySeconds',
      'priority',
      'isActive',
    ];
    const updates = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        if (key === 'couponCode') updates[key] = String(body[key]).trim().toUpperCase();
        else if (key === 'delaySeconds')
          updates[key] = Math.min(30, Math.max(0, Number(body[key]) || 0));
        else if (key === 'priority') updates[key] = Number(body[key]) || 0;
        else if (key === 'isActive') updates[key] = Boolean(body[key]);
        else updates[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
      }
    }

    const popup = await OfferPopup.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!popup) throw new ApiError('Offer popup not found.', 404);

    return NextResponse.json({ popup, message: 'Offer popup updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;

    const popup = await OfferPopup.findByIdAndDelete(id);
    if (!popup) throw new ApiError('Offer popup not found.', 404);

    return NextResponse.json({ message: 'Offer popup deleted.' });
  } catch (err) {
    return handleApiError(err);
  }
}
