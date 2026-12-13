'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IndianRupee, Package, Users, ShoppingBag, AlertTriangle, TrendingUp } from 'lucide-react';
import api, { formatINR } from '@/api/client';
import LuxuryLoader from '@/components/common/LuxuryLoader';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = () => {
    setLoading(true);
    setError('');
    api
      .get('/admin/overview')
      .then(({ data: res }) => setData(res))
      .catch((err) => setError(err?.message || 'Unable to load analytics right now.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  if (loading) return <LuxuryLoader label="Loading atelier analytics..." />;
  if (error || !data) {
    return (
      <div className="bg-white border border-stoneWarm p-8 text-center space-y-4">
        <p className="text-sm text-red-600 font-medium">{error || 'Unable to load analytics.'}</p>
        <button type="button" onClick={loadOverview} className="btn-luxury">
          Retry
        </button>
      </div>
    );
  }

  const { stats, recentOrders, lowStockProducts, monthlyRevenue, topProducts } = data;
  const maxMonthRev = Math.max(...(monthlyRevenue.map((m) => m.revenue) || [1]), 1);

  const cards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue),
      sub: `Avg order ${formatINR(stats.avgOrderValue)}`,
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.paidOrders} paid orders`,
      icon: Package,
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      sub: 'Registered patrons',
      icon: Users,
    },
    {
      label: 'Active Catalogue',
      value: stats.totalProducts,
      sub: `${lowStockProducts.length} low stock alerts`,
      icon: ShoppingBag,
    },
  ];

  return (
    <>
      <div className="space-y-8">
        <div>
          <span className="section-eyebrow">Executive Summary</span>
          <h1 className="font-serif text-4xl text-obsidian">Atelier Overview</h1>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {cards.map(({ label, value, sub, icon: Icon }) => (
            <div key={label} className="bg-white border border-stoneWarm p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-editorial text-neutral-500 font-semibold">
                  {label}
                </span>
                <div className="w-9 h-9 bg-ivory flex items-center justify-center text-champagne">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="font-serif text-3xl font-semibold text-obsidian">{value}</p>
              <p className="text-xs text-neutral-500 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revenue Overview Chart */}
          <div className="lg:col-span-7 bg-white border border-stoneWarm p-6 shadow-card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-serif text-2xl text-obsidian">Revenue Overview</h2>
                <p className="text-xs text-neutral-500">Monthly verified sales performance</p>
              </div>
              <TrendingUp className="w-5 h-5 text-champagne" />
            </div>

            {monthlyRevenue.length === 0 ? (
              <p className="text-sm text-neutral-500 py-10 text-center">No paid revenue recorded yet.</p>
            ) : (
              <div className="h-56 flex items-end gap-4 pt-6">
                {monthlyRevenue.map((m, idx) => {
                  const pct = Math.max(12, Math.round((m.revenue / maxMonthRev) * 100));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-medium text-obsidian">
                        {formatINR(m.revenue)}
                      </span>
                      <div
                        className="w-full max-w-[56px] bg-obsidian hover:bg-champagne transition-colors"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[11px] uppercase tracking-wider text-neutral-500">
                        {MONTHS[(m._id.month || 1) - 1]} {m._id.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="lg:col-span-5 bg-white border border-stoneWarm p-6 shadow-card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-obsidian flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Inventory Watch
              </h2>
              <Link href="/admin/products" className="text-xs text-champagne hover:underline">
                Manage Stock
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">
                All pieces are comfortably stocked.
              </p>
            ) : (
              <div className="divide-y divide-stoneWarm">
                {lowStockProducts.map((p) => (
                  <div key={p._id} className="py-3 flex items-center gap-3">
                    <img
                      src={p.images?.[0]?.url}
                      alt={p.name}
                      className="w-10 h-12 object-cover bg-ivory"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-obsidian truncate">{p.name}</p>
                      <p className="text-[11px] text-neutral-400">{p.sku}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                      {p.stock} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders & Top Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-stoneWarm p-6 shadow-card overflow-x-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-obsidian">Recent Orders</h2>
              <Link href="/admin/orders" className="text-xs text-champagne hover:underline">
                View All Orders
              </Link>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stoneWarm">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 pr-4 font-medium text-obsidian">{o.orderNumber}</td>
                    <td className="py-3 pr-4 text-neutral-600">{o.user?.name || o.shippingAddress?.fullName}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs px-2 py-0.5 ${
                          o.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-obsidian">{o.orderStatus}</td>
                    <td className="py-3 text-right font-semibold">{formatINR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 bg-white border border-stoneWarm p-6 shadow-card">
            <h2 className="font-serif text-2xl text-obsidian mb-5">Top Performing Pieces</h2>
            <div className="divide-y divide-stoneWarm">
              {topProducts.map((p) => (
                <div key={p._id} className="py-3 flex items-center gap-3">
                  <img
                    src={p.images?.[0]?.url}
                    alt={p.name}
                    className="w-10 h-12 object-cover bg-ivory"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-obsidian truncate">{p.name}</p>
                    <p className="text-xs text-neutral-500">
                      {p.soldCount} sold • {formatINR(p.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
