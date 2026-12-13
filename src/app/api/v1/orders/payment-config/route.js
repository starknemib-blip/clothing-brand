import { NextResponse } from 'next/server';
import { isRazorpayConfigured } from '@/server/config/razorpay';

export async function GET() {
  return NextResponse.json({
    razorpayConfigured: isRazorpayConfigured(),
    keyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : null,
    currency: 'INR',
  });
}
