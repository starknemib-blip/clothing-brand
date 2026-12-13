import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function POST(request) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const addr = await parseJson(request);

    const required = [
      ['fullName', 'Recipient name is required.'],
      ['phone', 'Phone number is required.'],
      ['line1', 'Street address is required.'],
      ['city', 'City is required.'],
      ['state', 'State is required.'],
      ['postalCode', 'Postal code is required.'],
    ];
    for (const [field, msg] of required) {
      if (!addr?.[field] || !String(addr[field]).trim()) {
        throw new ApiError(msg, 400);
      }
    }

    const user = await User.findById(authUser._id);
    if (addr.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
      addr.isDefault = true;
    }
    user.addresses.push(addr);
    await user.save();

    return NextResponse.json(
      { addresses: user.addresses, message: 'Address saved.' },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
