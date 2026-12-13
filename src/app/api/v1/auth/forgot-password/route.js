import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { ApiError, handleApiError, isValidEmail, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const { email } = await parseJson(request);
    if (!isValidEmail(email)) {
      throw new ApiError('Valid email required.', 400);
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return NextResponse.json({
        message: 'If an account matches this email, password reset instructions have been issued.',
      });
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const payload = {
      message: 'Password reset token generated. Valid for 30 minutes.',
    };
    if (process.env.NODE_ENV !== 'production') {
      payload.devResetToken = resetToken;
    }
    return NextResponse.json(payload);
  } catch (err) {
    return handleApiError(err);
  }
}
