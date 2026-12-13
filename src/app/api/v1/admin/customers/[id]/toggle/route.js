import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { requireAdmin } from '@/server/lib/auth';
import { ApiError, handleApiError } from '@/server/lib/api';

export async function PATCH(request, context) {
  try {
    await connectDB();
    await requireAdmin(request);
    const { id } = await context.params;

    const user = await User.findById(id);
    if (!user || user.role === 'admin') {
      throw new ApiError('Customer not found.', 404);
    }
    user.isActive = !user.isActive;
    await user.save();

    return NextResponse.json({
      customer: user,
      message: `Customer ${user.isActive ? 'activated' : 'deactivated'}.`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
