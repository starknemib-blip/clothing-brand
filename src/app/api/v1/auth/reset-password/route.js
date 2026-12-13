import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const { token, password } = await parseJson(request);
    if (!token) {
      throw new ApiError('Reset token is required.', 400);
    }
    if (!password || String(password).length < 6) {
      throw new ApiError('Password must be at least 6 characters.', 400);
    }

    const hashed = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpire: { $gt: new Date() },
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      throw new ApiError('Reset token is invalid or has expired.', 400);
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return NextResponse.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (err) {
    return handleApiError(err);
  }
}
