'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { formatINR } from '../../api/client';
import SEO from '../../components/common/SEO';

const STATUSES = [
  'Payment Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');

  const load = () => {
    const query = filterStatus === 'all' ? '' : `?status=${encodeURIComponent(filterStatus)}`;
    api
      .get(`/orders${query}`)
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [filterStatus]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      toast.success(`Order status updated to ${orderStatus}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Manage Orders" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow">Fulfillment</span>
            <h1 className="font-serif text-4xl text-obsidian">Orders ({orders.length})</h1>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-luxury w-56"
          >
            <option value="all">All Order Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-stoneWarm shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-ivory border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneWarm">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-ivory/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-obsidian">{o.orderNumber}</p>
                    <p className="text-[11px] text-neutral-400">
                      {new Date(o.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-obsidian">{o.user?.name || o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-neutral-500">{o.shippingAddress?.city}</p>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600">{o.items?.length} piece(s)</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs px-2 py-0.5 ${
                        o.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{formatINR(o.totalAmount)}</td>
                  <td className="py-3.5 px-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="border border-stoneWarm px-2.5 py-1.5 text-xs bg-white text-obsidian"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
