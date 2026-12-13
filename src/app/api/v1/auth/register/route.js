import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { signToken, sanitizeUser } from '@/server/lib/auth';
import { ApiError, handleApiError, isValidEmail, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password, phone } = await parseJson(request);

    if (!name || String(name).trim().length < 2 || String(name).trim().length > 80) {
      throw new ApiError('Full name is required.', 400);
    }
    if (!isValidEmail(email)) {
      throw new ApiError('Please enter a valid email address.', 400);
    }
    if (!password || String(password).length < 6) {
      throw new ApiError('Password must be at least 6 characters.', 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError('An account with this email already exists.', 409);
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      phone: phone ? String(phone).trim() : '',
      role: 'customer',
    });

    const token = signToken(user._id);
    return NextResponse.json({ token, user: sanitizeUser(user) }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
