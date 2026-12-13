import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import Product from '@/server/models/Product';
import { getRazorpayInstance, isRazorpayConfigured } from '@/server/config/razorpay';
import { calculateShipping, evaluateCoupon } from '@/server/utils/pricing';
import { requireAuth } from '@/server/lib/auth';
import { ApiError, handleApiError, parseJson } from '@/server/lib/api';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MA-${datePart}-${rand}`;
}

export async function POST(request) {
  try {
    await connectDB();
    const user = await requireAuth(request);

    if (!isRazorpayConfigured()) {
      throw new ApiError(
        'Razorpay payment gateway is not configured on the server. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.',
        503,
        { code: 'RAZORPAY_NOT_CONFIGURED' }
      );
    }

    const { items, shippingAddress, couponCode } = await parseJson(request);
    if (!Array.isArray(items) || items.length === 0) {
      throw new ApiError('Your shopping bag is empty.', 400);
    }

    const requiredAddr = [
      ['fullName', 'Recipient name is required.'],
      ['phone', 'Phone number is required.'],
      ['line1', 'Address line 1 is required.'],
      ['city', 'City is required.'],
      ['state', 'State is required.'],
      ['postalCode', 'Postal code is required.'],
    ];
    for (const [field, msg] of requiredAddr) {
      if (!shippingAddress?.[field] || !String(shippingAddress[field]).trim()) {
        throw new ApiError(msg, 400);
      }
    }

    const productIds = items.map((i) => i.productId || i.product);
    const dbProducts = await Product.find({ _id: { $in: productIds }, isActive: true });
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const id = String(item.productId || item.product);
      const product = productMap.get(id);
      if (!product) {
        throw new ApiError('One or more products are no longer available.', 400);
      }
      const qty = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < qty) {
        throw new ApiError(`Insufficient stock for ${product.name}. Only ${product.stock} left.`, 400);
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0]?.url || '',
        price: product.price,
        quantity: qty,
        size: item.size || product.sizes?.[0] || 'M',
        color: item.color || product.colors?.[0]?.name || 'Default',
      });
      subtotal += product.price * qty;
    }

    const { coupon, discountAmount } = await evaluateCoupon(couponCode, subtotal);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingCharge = calculateShipping(discountedSubtotal);
    const totalAmount = discountedSubtotal + shippingCharge;
    const amountInPaise = Math.round(totalAmount * 100);

    const orderNumber = generateOrderNumber();
    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        orderNumber,
        customerEmail: user.email,
      },
    });

    const order = await Order.create({
      orderNumber,
      user: user._id,
      items: verifiedItems,
      shippingAddress: {
        ...shippingAddress,
        email: shippingAddress.email || user.email,
      },
      subtotal,
      discountAmount,
      couponCode: coupon ? coupon.code : '',
      shippingCharge,
      totalAmount,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Pending',
      razorpayOrderId: razorpayOrder.id,
      orderStatus: 'Payment Pending',
      trackingHistory: [
        {
          status: 'Payment Pending',
          note: 'Order initiated. Awaiting Razorpay payment verification.',
        },
      ],
    });

    return NextResponse.json(
      {
        orderId: order._id,
        orderNumber: order.orderNumber,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        summary: {
          subtotal,
          discountAmount,
          shippingCharge,
          totalAmount,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
