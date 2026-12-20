'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import api, { formatINR } from '@/api/client';
import LuxuryLoader from '@/components/common/LuxuryLoader';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cached = null;
    try {
      const raw = sessionStorage.getItem('ma_last_order');
      if (raw) cached = JSON.parse(raw);
    } catch {
      cached = null;
    }

    if (cached && String(cached._id) === String(id)) {
      setOrder(cached);
      setLoading(false);
      return;
    }

    if (!id) {
      setLoading(false);
      return;
    }

    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LuxuryLoader label="Loading confirmation..." />;

  return (
    <>
      <section className="py-20 bg-ivory min-h-[70vh] flex items-center">
        <div className="container-luxury max-w-2xl">
          <div className="bg-white p-8 sm:p-12 border border-stoneWarm shadow-luxury text-center">
            <CheckCircle2 className="w-14 h-14 text-champagne mx-auto mb-5" />
            <span className="section-eyebrow">Payment Verified</span>
            <h1 className="font-serif text-4xl text-obsidian">Thank You for Your Order</h1>
            <p className="text-sm text-neutral-600 mt-3 leading-relaxed">
              Our Mumbai atelier has received your verified order and begun preparing your garments
              in signature linen packaging.
            </p>

            {order && (
              <div className="mt-8 bg-ivory p-6 text-left space-y-3 text-sm border border-stoneWarm">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Order Number</span>
                  <strong className="text-obsidian">{order.orderNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment Status</span>
                  <strong className="text-emerald-700">{order.paymentStatus}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Total Paid</span>
                  <strong className="text-obsidian">{formatINR(order.totalAmount)}</strong>
                </div>
                {order.trackingNumber && (
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Tracking ID</span>
                    <strong className="text-obsidian">{order.trackingNumber}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {order?.orderNumber && (
                <Link
                  href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                  className="btn-luxury"
                >
                  Track Live Location <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link href="/account?tab=orders" className="btn-luxury-outline">
                <Package className="w-4 h-4" /> View My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
