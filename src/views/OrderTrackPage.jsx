'use client';

import { useState } from 'react';
import { Search, Package, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '../api/client';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';

export default function OrderTrackPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(orderNumber.trim())}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Track Order" description="Track your MAHYAM delivery in real time." />
      <PageTitle title="Tracking Order" breadcrumb="Track Order" />
      <section className="py-16 bg-white min-h-[65vh]">
        <div className="container-luxury max-w-2xl">
          <div className="text-center mb-10">
            <span className="section-eyebrow">Atelier Dispatch</span>
            <h1 className="section-heading">Track Your Order</h1>
            <p className="text-sm text-neutral-600 mt-2">
              Enter your order number (e.g., <code>MA-261204-7392</code>) for live dispatch milestones.
            </p>
          </div>

          <form onSubmit={handleTrack} className="flex gap-3 bg-white p-4 border border-stoneWarm shadow-card">
            <input
              type="text"
              required
              placeholder="Enter Order Number (e.g. MA-261204-7392)"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="input-luxury flex-1 border-0"
            />
            <button type="submit" disabled={loading} className="btn-luxury px-7">
              <Search className="w-4 h-4" /> {loading ? 'Searching...' : 'Track'}
            </button>
          </form>

          {order && (
            <div className="mt-8 bg-white border border-stoneWarm p-7 sm:p-9 space-y-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stoneWarm">
                <div>
                  <p className="text-xs uppercase tracking-editorial text-champagne font-semibold">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Destination: {order.shippingAddress?.city}, {order.shippingAddress?.state}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-ivory border border-champagne/40 text-xs uppercase tracking-wider font-semibold text-obsidian">
                    <Package className="w-3.5 h-3.5 text-champagne" /> {order.orderStatus}
                  </span>
                  <p className="font-serif text-2xl mt-1 text-obsidian">
                    {formatINR(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs uppercase tracking-luxury text-neutral-500 font-semibold">
                  Shipment Timeline
                </h3>
                {(order.trackingHistory || []).map((ev, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <CheckCircle2 className="w-4 h-4 text-champagne mt-1 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-obsidian">{ev.status}</p>
                      <p className="text-xs text-neutral-600">{ev.note}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {new Date(ev.timestamp).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
