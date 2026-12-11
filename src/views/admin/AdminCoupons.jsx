'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '../../api/client';
import SEO from '../../components/common/SEO';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 3000,
    maxDiscount: 5000,
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  });

  const load = () =>
    api
      .get('/coupons')
      .then(({ data }) => setCoupons(data.coupons || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscount: Number(form.maxDiscount),
      });
      toast.success('Coupon created');
      setForm((f) => ({ ...f, code: '', description: '' }));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleActive = async (c) => {
    try {
      await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
      toast.success('Coupon status updated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await api.delete(`/coupons/${id}`);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Manage Coupons" />
      <div className="space-y-8">
        <div>
          <span className="section-eyebrow">Promotions</span>
          <h1 className="font-serif text-4xl text-obsidian">Discount Coupons</h1>
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-white border border-stoneWarm p-6 shadow-card grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Code (e.g. LUXE25) *"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="input-luxury"
          />
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="input-luxury"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Flat Amount (₹)</option>
          </select>
          <input
            type="number"
            required
            min={1}
            placeholder="Value"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            className="input-luxury"
          />
          <input
            type="number"
            min={0}
            placeholder="Min Order (₹)"
            value={form.minOrderAmount}
            onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-luxury md:col-span-2"
          />
          <input
            type="date"
            required
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="input-luxury"
          />
          <button type="submit" className="btn-luxury">
            <Plus className="w-4 h-4" /> Create Coupon
          </button>
        </form>

        <div className="bg-white border border-stoneWarm shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-ivory border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Discount</th>
                <th className="py-3.5 px-4">Min Order</th>
                <th className="py-3.5 px-4">Redemptions</th>
                <th className="py-3.5 px-4">Expires</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneWarm">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold tracking-wider text-obsidian">{c.code}</p>
                    <p className="text-xs text-neutral-500">{c.description}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-champagne">
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}%`
                      : formatINR(c.discountValue)}
                  </td>
                  <td className="py-3.5 px-4">{formatINR(c.minOrderAmount)}</td>
                  <td className="py-3.5 px-4">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-neutral-500">
                    {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`text-xs px-2.5 py-1 ${
                        c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4 inline" />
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
