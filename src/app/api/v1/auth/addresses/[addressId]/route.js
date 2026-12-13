import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

export async function PUT(request, context) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const { addressId } = await context.params;
    const body = await parseJson(request);

    const user = await User.findById(authUser._id);
    const address = user.addresses.id(addressId);
    if (!address) {
      throw new ApiError('Address not found.', 404);
    }

    if (body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    Object.assign(address, body);
    await user.save();

    return NextResponse.json({ addresses: user.addresses, message: 'Address updated.' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    const authUser = await requireAuth(request);
    const { addressId } = await context.params;

    const user = await User.findById(authUser._id);
    const address = user.addresses.id(addressId);
    if (!address) {
      throw new ApiError('Address not found.', 404);
    }

    address.deleteOne();
    await user.save();

    return NextResponse.json({ addresses: user.addresses, message: 'Address removed.' });
  } catch (err) {
    return handleApiError(err);
  }
}
