import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { requireAuth, sanitizeUser } from '@/server/lib/auth';
import { handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const { name, phone, password } = await parseJson(request);

    const user = await User.findById(authUser._id).select('+password');
    if (name) user.name = String(name).trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (password && String(password).length >= 6) {
      user.password = password;
    }
    await user.save();

    return NextResponse.json({
      user: sanitizeUser(user),
      message: 'Profile updated successfully.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
