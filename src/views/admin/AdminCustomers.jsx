'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { formatINR } from '../../api/client';
import SEO from '../../components/common/SEO';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);

  const load = () =>
    api
      .get('/admin/customers')
      .then(({ data }) => setCustomers(data.customers || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.patch(`/admin/customers/${id}/toggle`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Manage Customers" />
      <div className="space-y-6">
        <div>
          <span className="section-eyebrow">Client Directory</span>
          <h1 className="font-serif text-4xl text-obsidian">Customers ({customers.length})</h1>
        </div>

        <div className="bg-white border border-stoneWarm shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-ivory border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                <th className="py-3.5 px-4">Patron</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Lifetime Spend</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneWarm">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-ivory/40">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-obsidian">{c.name}</p>
                    <p className="text-xs text-neutral-500">{c.email}</p>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600">{c.phone || '—'}</td>
                  <td className="py-3.5 px-4">{c.ordersCount}</td>
                  <td className="py-3.5 px-4 font-semibold">{formatINR(c.totalSpent)}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs px-2 py-0.5 ${
                        c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(c._id)}
                      className="text-xs uppercase tracking-editorial text-obsidian hover:text-champagne underline"
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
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
