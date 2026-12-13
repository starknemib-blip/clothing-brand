import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import User from '@/server/models/User';
import Order from '@/server/models/Order';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).lean();
    const orderStats = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      {
        $group: {
          _id: '$user',
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
        },
      },
    ]);
    const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
    const enriched = customers.map((c) => ({
      ...c,
      ordersCount: statsMap.get(String(c._id))?.ordersCount || 0,
      totalSpent: statsMap.get(String(c._id))?.totalSpent || 0,
    }));

    return NextResponse.json({ customers: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}
