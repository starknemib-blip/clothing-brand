import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Subscriber from '@/server/models/Subscriber';
import { ApiError, handleApiError, isValidEmail, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const body = await parseJson(request);
    const email = String(body.email || '').trim().toLowerCase();

    if (!isValidEmail(email)) {
      throw new ApiError('Please enter a valid email address.', 400);
    }

    const existing = await Subscriber.findOne({ email });
    if (existing) {
      return NextResponse.json({ message: 'You are already part of the MAHYAM private list.' });
    }

    await Subscriber.create({ email });
    return NextResponse.json(
      { message: 'Welcome to MAHYAM. Use code MAHYAM15 for 15% off your first order.' },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
