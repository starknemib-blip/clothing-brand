import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import Order from '@/server/models/Order';
import User from '@/server/models/User';
import Product from '@/server/models/Product';
import { requireAdmin } from '@/server/lib/auth';
import { handleApiError } from '@/server/lib/api';

export async function GET(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const [
      revenueAgg,
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      recentOrders,
      statusBreakdown,
      monthlyRevenue,
      topProducts,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: 'Paid' } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            paidOrders: { $sum: 1 },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 8 } })
        .select('name sku stock price images')
        .sort({ stock: 1 })
        .limit(6)
        .lean(),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { paymentStatus: 'Paid' } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 6 },
      ]),
      Product.find()
        .sort({ soldCount: -1 })
        .limit(5)
        .select('name slug price soldCount stock images rating')
        .lean(),
    ]);

    const rev = revenueAgg[0] || { totalRevenue: 0, paidOrders: 0, avgOrderValue: 0 };

    return NextResponse.json({
      stats: {
        totalRevenue: rev.totalRevenue,
        paidOrders: rev.paidOrders,
        avgOrderValue: Math.round(rev.avgOrderValue || 0),
        totalOrders,
        totalCustomers,
        totalProducts,
      },
      lowStockProducts,
      recentOrders,
      statusBreakdown,
      monthlyRevenue,
      topProducts,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
