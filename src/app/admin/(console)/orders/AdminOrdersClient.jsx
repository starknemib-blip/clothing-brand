'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Navigation,
  LocateFixed,
  Send,
  BellRing,
  X,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { getCurrentLocationAddress } from '@/lib/capacitor';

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
  const [updatingId, setUpdatingId] = useState('');

  // Live GPS modal state
  const [gpsOrder, setGpsOrder] = useState(null);
  const [gpsForm, setGpsForm] = useState({
    lat: '',
    lng: '',
    address: '',
    etaText: '',
    note: '',
  });
  const [locating, setLocating] = useState(false);

  // Mobile Notification Broadcast modal state
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastSending, setBroadcastSending] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    type: 'offer',
    title: '',
    body: '',
    couponCode: '',
    route: '/shop',
  });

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
    setUpdatingId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      toast.success(`Order updated to ${orderStatus} & customer notified!`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const handleAdvanceNextStop = async (order) => {
    setUpdatingId(order._id);
    try {
      const { data } = await api.put(`/orders/${order._id}/location`, {
        advanceStep: true,
        notifyCustomer: true,
      });
      toast.success(
        `Moved ${order.orderNumber} → ${data.order.liveLocation?.address || data.order.orderStatus}`
      );
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const openGpsModal = (order) => {
    setGpsOrder(order);
    setGpsForm({
      lat: order.liveLocation?.lat ?? '',
      lng: order.liveLocation?.lng ?? '',
      address: order.liveLocation?.address || '',
      etaText: order.courier?.etaText || '',
      note: '',
    });
  };

  const handleFillDeviceGps = async () => {
    setLocating(true);
    try {
      const geo = await getCurrentLocationAddress();
      setGpsForm((prev) => ({
        ...prev,
        lat: geo.latitude ? Number(geo.latitude).toFixed(5) : prev.lat,
        lng: geo.longitude ? Number(geo.longitude).toFixed(5) : prev.lng,
        address:
          [geo.line1, geo.city, geo.state].filter(Boolean).join(', ') || prev.address,
      }));
      toast.success('Captured live device GPS coordinates');
    } catch (err) {
      toast.error(err?.message || 'Unable to read device GPS.');
    } finally {
      setLocating(false);
    }
  };

  const handlePushGps = async (e) => {
    e.preventDefault();
    if (!gpsOrder) return;
    setUpdatingId(gpsOrder._id);
    try {
      await api.put(`/orders/${gpsOrder._id}/location`, {
        lat: Number(gpsForm.lat),
        lng: Number(gpsForm.lng),
        address: gpsForm.address,
        etaText: gpsForm.etaText,
        note: gpsForm.note,
        notifyCustomer: true,
      });
      toast.success(`Live GPS pushed for ${gpsOrder.orderNumber}!`);
      setGpsOrder(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastSending(true);
    try {
      const { data } = await api.post('/notifications/broadcast', broadcastForm);
      toast.success(data.message);
      setBroadcastForm({
        type: 'offer',
        title: '',
        body: '',
        couponCode: '',
        route: '/shop',
      });
      setBroadcastOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBroadcastSending(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow">Fulfillment &amp; Live Dispatch</span>
            <h1 className="font-serif text-4xl text-obsidian">Orders ({orders.length})</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setBroadcastOpen(true)}
              className="btn-luxury py-2.5 px-5 text-xs"
            >
              <BellRing className="w-4 h-4" /> Send Mobile Offer / Alert
            </button>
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
        </div>

        <div className="bg-white border border-stoneWarm shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-ivory border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Live Location</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status &amp; Live GPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneWarm">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-ivory/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-obsidian">{o.orderNumber}</p>
                    <p className="text-[11px] text-neutral-400">
                      {new Date(o.createdAt).toLocaleDateString('en-IN')} • {o.items?.length} pc
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-obsidian">{o.user?.name || o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-neutral-500">
                      {o.shippingAddress?.city}, {o.shippingAddress?.state}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[220px]">
                    <p className="text-xs text-obsidian font-medium truncate flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#f53f85] shrink-0" />
                      {o.liveLocation?.address || 'Atelier Mumbai'}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {o.orderStatus === 'Delivered'
                        ? 'Delivered'
                        : `${o.distanceRemainingKm ?? 0} km left`}
                    </p>
                  </td>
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
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={o.orderStatus}
                        disabled={updatingId === o._id}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        className="border border-stoneWarm px-2.5 py-1.5 text-xs bg-white text-obsidian"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      {o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled' && (
                        <button
                          type="button"
                          disabled={updatingId === o._id}
                          onClick={() => handleAdvanceNextStop(o)}
                          title="Move courier to next checkpoint & notify customer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-obsidian text-white text-[11px] font-semibold hover:bg-[#f53f85] transition-colors disabled:opacity-50"
                        >
                          <Navigation className="w-3 h-3" /> Next Stop
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openGpsModal(o)}
                        title="Push custom or device GPS location"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-stoneWarm bg-white text-obsidian text-[11px] font-semibold hover:border-[#f53f85] hover:text-[#f53f85]"
                      >
                        <LocateFixed className="w-3 h-3" /> GPS
                      </button>

                      <Link
                        href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                        target="_blank"
                        title="Open customer live tracking map"
                        className="p-1.5 text-neutral-500 hover:text-[#f53f85]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Live GPS Modal */}
      {gpsOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-stoneWarm shadow-luxury max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-stoneWarm pb-3">
              <div>
                <h2 className="font-serif text-2xl text-obsidian">
                  Update Live GPS — {gpsOrder.orderNumber}
                </h2>
                <p className="text-xs text-neutral-500">
                  Instantly updates the customer&apos;s live map via Socket.IO &amp; sends a mobile
                  alert.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGpsOrder(null)}
                className="p-1 text-neutral-500 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePushGps} className="space-y-4">
              <button
                type="button"
                onClick={handleFillDeviceGps}
                disabled={locating}
                className="optional-btn w-full py-2 text-xs"
              >
                <LocateFixed className="w-4 h-4 text-[#f53f85]" />
                {locating ? 'Reading Device GPS...' : 'Capture My Current Device GPS'}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Latitude *"
                  value={gpsForm.lat}
                  onChange={(e) => setGpsForm({ ...gpsForm, lat: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Longitude *"
                  value={gpsForm.lng}
                  onChange={(e) => setGpsForm({ ...gpsForm, lng: e.target.value })}
                  className="input-luxury"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Location Hub / Street Name *"
                value={gpsForm.address}
                onChange={(e) => setGpsForm({ ...gpsForm, address: e.target.value })}
                className="input-luxury"
              />
              <input
                type="text"
                placeholder="ETA Message (e.g. Arriving in 25 mins)"
                value={gpsForm.etaText}
                onChange={(e) => setGpsForm({ ...gpsForm, etaText: e.target.value })}
                className="input-luxury"
              />
              <input
                type="text"
                placeholder="Dispatch Note (optional)"
                value={gpsForm.note}
                onChange={(e) => setGpsForm({ ...gpsForm, note: e.target.value })}
                className="input-luxury"
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setGpsOrder(null)}
                  className="optional-btn px-5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-luxury px-6 py-2 text-xs">
                  <Send className="w-3.5 h-3.5" /> Push Live Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Broadcast Mobile Offer / Onboarding Notification Modal */}
      {broadcastOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-stoneWarm shadow-luxury max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-stoneWarm pb-3">
              <div>
                <h2 className="font-serif text-2xl text-obsidian">Broadcast Mobile Notification</h2>
                <p className="text-xs text-neutral-500">
                  Sends instant push/local alerts to all Android, iOS, and Web customers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="p-1 text-neutral-500 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={broadcastForm.type}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, type: e.target.value })}
                  className="input-luxury"
                >
                  <option value="offer">Offer / Flash Sale</option>
                  <option value="onboarding">Onboarding / Welcome</option>
                  <option value="order">Order Announcement</option>
                  <option value="system">Store Update</option>
                </select>
                <input
                  type="text"
                  placeholder="Coupon Code (e.g. MAHYAM20)"
                  value={broadcastForm.couponCode}
                  onChange={(e) =>
                    setBroadcastForm({ ...broadcastForm, couponCode: e.target.value })
                  }
                  className="input-luxury"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Notification Title * (e.g. Weekend Flash Sale — 20% Off!)"
                value={broadcastForm.title}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                className="input-luxury"
              />
              <textarea
                rows={3}
                required
                placeholder="Notification Message *"
                value={broadcastForm.body}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, body: e.target.value })}
                className="input-luxury"
              />
              <input
                type="text"
                placeholder="Tap Destination Route (default: /shop)"
                value={broadcastForm.route}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, route: e.target.value })}
                className="input-luxury"
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBroadcastOpen(false)}
                  className="optional-btn px-5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={broadcastSending}
                  className="btn-luxury px-6 py-2 text-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  {broadcastSending ? 'Sending...' : 'Send Broadcast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
