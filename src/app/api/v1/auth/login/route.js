import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { signToken, sanitizeUser } from '@/server/lib/auth';
import { ApiError, handleApiError, isValidEmail, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const { email, password } = await parseJson(request);

    if (!isValidEmail(email)) {
      throw new ApiError('Valid email is required.', 400);
    }
    if (!password) {
      throw new ApiError('Password is required.', 400);
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      throw new ApiError('Invalid email or password.', 401);
    }
    if (!user.isActive) {
      throw new ApiError('This account has been deactivated.', 403);
    }

    const token = signToken(user._id);
    return NextResponse.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}
