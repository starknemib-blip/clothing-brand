'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  Package,
  CheckCircle2,
  MapPin,
  Phone,
  Truck,
  Clock,
  Radio,
  RefreshCw,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { getRealtimeSocket } from '@/lib/socket';
import PageTitle from '@/components/common/PageTitle';

const ORDER_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

const SAMPLE_LIVE_ORDERS = [
  { number: 'MA-261129-6104', label: 'Out for Delivery (Bengaluru)' },
  { number: 'MA-261204-7392', label: 'In Transit (New Delhi)' },
  { number: 'MA-261207-8215', label: 'Atelier Processing' },
];

export default function OrderTrackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const urlOrder = searchParams.get('order') || '';
  const [orderNumber, setOrderNumber] = useState(urlOrder);
  const [order, setOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [socketLive, setSocketLive] = useState(false);
  const joinedOrderRef = useRef('');

  const fetchOrder = useCallback(async (num, { silent = false } = {}) => {
    const clean = String(num || '').trim().toUpperCase();
    if (!clean) return;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(clean)}`);
      setOrder(data.order);
    } catch (err) {
      if (!silent) {
        setOrder(null);
        toast.error(err.message || 'Order not found.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load query-param order on mount / URL change
  useEffect(() => {
    if (urlOrder) {
      setOrderNumber(urlOrder);
      fetchOrder(urlOrder);
    }
  }, [urlOrder, fetchOrder]);

  // Load logged-in customer's own orders for one-tap tracking
  useEffect(() => {
    if (!isAuthenticated) {
      setMyOrders([]);
      return;
    }
    api
      .get('/orders/my-orders')
      .then(({ data }) => setMyOrders((data.orders || []).slice(0, 5)))
      .catch(() => {});
  }, [isAuthenticated]);

  // Subscribe to Socket.IO real-time updates + resilient 10s serverless polling fallback
  useEffect(() => {
    if (!order?.orderNumber) return;
    const activeNum = order.orderNumber;
    const socket = getRealtimeSocket();

    const joinRoom = () => {
      if (!socket) return;
      setSocketLive(true);
      socket.emit('join:order', activeNum);
      joinedOrderRef.current = activeNum;
    };

    const onDisconnect = () => setSocketLive(false);

    const onOrderUpdated = (updated) => {
      if (updated?.orderNumber === activeNum) {
        setOrder(updated);
        toast.success(`Live update: ${updated.orderStatus}`, { icon: '🚚' });
      }
    };

    const onOrderLocation = (payload) => {
      if (payload?.orderNumber === activeNum) {
        setOrder((prev) =>
          prev
            ? {
                ...prev,
                orderStatus: payload.orderStatus || prev.orderStatus,
                liveLocation: payload.liveLocation || prev.liveLocation,
                routeCheckpoints: payload.routeCheckpoints || prev.routeCheckpoints,
                courier: payload.courier || prev.courier,
                distanceRemainingKm:
                  payload.distanceRemainingKm !== undefined
                    ? payload.distanceRemainingKm
                    : prev.distanceRemainingKm,
                progressPercent:
                  payload.progressPercent !== undefined
                    ? payload.progressPercent
                    : prev.progressPercent,
                trackingHistory: payload.trackingHistory || prev.trackingHistory,
              }
            : prev
        );
      }
    };

    if (socket) {
      if (socket.connected) joinRoom();
      socket.on('connect', joinRoom);
      socket.on('disconnect', onDisconnect);
      socket.on('order:updated', onOrderUpdated);
      socket.on('order:location', onOrderLocation);
    }

    const pollInterval = setInterval(() => {
      if (!socket || !socket.connected) {
        fetchOrder(activeNum, { silent: true });
      }
    }, 10000);

    return () => {
      clearInterval(pollInterval);
      if (socket) {
        if (joinedOrderRef.current) {
          socket.emit('leave:order', joinedOrderRef.current);
          joinedOrderRef.current = '';
        }
        socket.off('connect', joinRoom);
        socket.off('disconnect', onDisconnect);
        socket.off('order:updated', onOrderUpdated);
        socket.off('order:location', onOrderLocation);
      }
    };
  }, [order?.orderNumber, fetchOrder]);

  const handleTrack = (e) => {
    e.preventDefault();
    const clean = orderNumber.trim().toUpperCase();
    if (!clean) return;
    router.replace(`/track-order?order=${encodeURIComponent(clean)}`, { scroll: false });
    fetchOrder(clean);
  };

  const quickSelectOrder = (num) => {
    setOrderNumber(num);
    router.replace(`/track-order?order=${encodeURIComponent(num)}`, { scroll: false });
    fetchOrder(num);
  };

  const stepIdx = order ? ORDER_STEPS.indexOf(order.orderStatus) : -1;

  return (
    <>
      <PageTitle title="Where Is My Order?" breadcrumb="Live Tracking" />

      <section className="py-12 sm:py-16 bg-white min-h-[70vh]">
        <div className="container-luxury max-w-5xl">
          <div className="text-center mb-8">
            <span className="section-eyebrow">Real-Time Atelier Dispatch</span>
            <h1 className="section-heading">Where Is My Order?</h1>
            <p className="text-sm text-neutral-600 mt-2 max-w-xl mx-auto">
              Track your parcel&apos;s live status, current location, courier partner, estimated
              arrival time, and dispatch milestones in real time.
            </p>
          </div>

          {/* Search Box */}
          <form
            onSubmit={handleTrack}
            className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 border border-stoneWarm shadow-card max-w-2xl mx-auto"
          >
            <input
              type="text"
              required
              placeholder="Enter Order Number (e.g. MA-261129-6104)"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="input-luxury flex-1 border-0"
            />
            <button type="submit" disabled={loading} className="btn-luxury px-7 shrink-0">
              <Search className="w-4 h-4" /> {loading ? 'Locating...' : 'Track Live'}
            </button>
          </form>

          {/* Customer's Own Recent Orders OR Sample Live Demo Orders */}
          <div className="mt-4 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 text-xs">
            {myOrders.length > 0 ? (
              <>
                <span className="text-neutral-500 font-medium">Your Orders:</span>
                {myOrders.map((o) => (
                  <button
                    key={o._id}
                    type="button"
                    onClick={() => quickSelectOrder(o.orderNumber)}
                    className={`px-3 py-1 border transition-colors ${
                      order?.orderNumber === o.orderNumber
                        ? 'bg-black text-white border-black'
                        : 'bg-[#f8f8f8] border-[#eeeeee] text-black hover:border-[#f53f85]'
                    }`}
                  >
                    {o.orderNumber} • {o.orderStatus}
                  </button>
                ))}
              </>
            ) : (
              <>
                <span className="text-neutral-500 font-medium">Try live demo order:</span>
                {SAMPLE_LIVE_ORDERS.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => quickSelectOrder(s.number)}
                    className={`px-3 py-1 border transition-colors ${
                      order?.orderNumber === s.number
                        ? 'bg-black text-white border-black'
                        : 'bg-[#f8f8f8] border-[#eeeeee] text-black hover:border-[#f53f85]'
                    }`}
                  >
                    {s.number} ({s.label})
                  </button>
                ))}
              </>
            )}
          </div>

          {/* Live Tracking Dashboard */}
          {order && (
            <div className="mt-10 space-y-6">
              {/* Top Summary Bar */}
              <div className="bg-white border border-stoneWarm p-5 sm:p-7 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-stoneWarm">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs uppercase tracking-editorial text-[#f53f85] font-bold">
                        {order.orderNumber}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                        <Radio className="w-3 h-3 animate-pulse" />
                        {socketLive ? 'Socket.IO Live' : 'Auto-Syncing'}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-obsidian mt-1.5">
                      {order.orderStatus}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#f53f85]" />
                        {order.courier?.etaText || 'Live dispatch active'}
                      </span>
                      {order.trackingNumber && (
                        <span>
                          AWB: <strong className="text-black">{order.trackingNumber}</strong>
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fetchOrder(order.orderNumber, { silent: true })}
                      disabled={refreshing}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#eeeeee] bg-[#f8f8f8] text-xs font-semibold text-black hover:border-[#f53f85]"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                    <div className="text-right">
                      <p className="text-[11px] uppercase text-neutral-400">Order Total</p>
                      <p className="font-serif text-2xl font-bold text-obsidian leading-none">
                        {formatINR(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 5-Stage Progress Stepper */}
                {order.orderStatus !== 'Cancelled' && (
                  <div className="pt-5">
                    <div className="grid grid-cols-5 gap-2">
                      {ORDER_STEPS.map((st, idx) => {
                        const completed = idx <= stepIdx;
                        const active = idx === stepIdx;
                        return (
                          <div key={st} className="text-center">
                            <div
                              className={`h-2 mb-2 transition-all ${
                                completed ? 'bg-[#f53f85]' : 'bg-[#eeeeee]'
                              } ${active ? 'animate-pulse' : ''}`}
                            />
                            <span
                              className={`block text-[10px] sm:text-xs font-semibold ${
                                completed ? 'text-black' : 'text-neutral-400'
                              }`}
                            >
                              {st}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Current Location & Route Summary (Map-free) */}
              <div className="bg-white border border-stoneWarm p-5 sm:p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-[#fff0f6] border border-[#f53f85]/20 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#f53f85]" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-editorial text-neutral-400 font-semibold m-0">
                        Current Parcel Location
                      </p>
                      <p className="text-base sm:text-lg font-bold text-obsidian mt-0.5 m-0">
                        {order.liveLocation?.address || 'MAHYAM Atelier, Mumbai'}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5 m-0">
                        From {order.originLocation?.label || 'MAHYAM Atelier, Mumbai'} to{' '}
                        {order.shippingAddress?.city}, {order.shippingAddress?.state}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="bg-[#f8f8f8] border border-[#eeeeee] px-3.5 py-2 text-right">
                      <span className="block text-[10px] uppercase text-neutral-400">
                        Estimated Arrival
                      </span>
                      <strong className="text-obsidian">
                        {order.courier?.etaText || 'Live dispatch active'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Courier + Route Details + Timeline */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Timeline */}
                <div className="lg:col-span-7 bg-white border border-stoneWarm p-6 shadow-card space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg font-bold text-black flex items-center gap-2">
                      <Navigation className="w-4 h-4 text-[#f53f85]" /> Live Shipment Timeline
                    </h3>
                    <span className="text-xs text-neutral-500">
                      {(order.trackingHistory || []).length} update(s)
                    </span>
                  </div>

                  <div className="space-y-4 relative before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#eeeeee]">
                    {[...(order.trackingHistory || [])].reverse().map((ev, i) => (
                      <div key={i} className="flex gap-4 items-start relative pl-1">
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 bg-white z-10 ${
                            i === 0 ? 'text-[#f53f85]' : 'text-black'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-black m-0">{ev.status}</p>
                            <span className="text-[11px] text-neutral-400">
                              {new Date(ev.timestamp).toLocaleString('en-IN')}
                            </span>
                          </div>
                          {ev.note && (
                            <p className="text-xs text-neutral-600 mt-0.5 m-0">{ev.note}</p>
                          )}
                          {ev.location && (
                            <p className="text-[11px] text-[#f53f85] font-medium mt-1 m-0 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {ev.location}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Courier Card + Destination + Items */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Courier Card */}
                  <div className="bg-white border border-stoneWarm p-6 shadow-card space-y-4">
                    <h3 className="font-heading text-lg font-bold text-black flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#f53f85]" /> Courier &amp; Delivery
                    </h3>
                    <div className="bg-[#f8f8f8] border border-[#eeeeee] p-4 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Courier Partner</span>
                        <strong className="text-black text-right">{order.courier?.partner}</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Delivery Executive</span>
                        <strong className="text-black text-right">{order.courier?.name}</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Vehicle</span>
                        <strong className="text-black text-right">{order.courier?.vehicle}</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Destination</span>
                        <strong className="text-black text-right">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state}
                        </strong>
                      </div>
                    </div>

                    {order.courier?.phone && (
                      <a
                        href={`tel:${order.courier.phone.replace(/\s+/g, '')}`}
                        className="optional-btn w-full py-2.5 text-xs"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call Courier ({order.courier.phone})
                      </a>
                    )}
                  </div>

                  {/* Items in Parcel */}
                  {order.items?.length > 0 && (
                    <div className="bg-white border border-stoneWarm p-6 shadow-card space-y-3">
                      <h3 className="font-heading text-base font-bold text-black flex items-center gap-2">
                        <Package className="w-4 h-4 text-[#f53f85]" /> Parcel Contents (
                        {order.items.length})
                      </h3>
                      <div className="divide-y divide-[#eeeeee]">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-2.5 flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-14 object-cover bg-[#f8f8f8]"
                            />
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/product/${item.slug}`}
                                className="text-xs font-bold text-black hover:text-[#f53f85] line-clamp-1"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[11px] text-neutral-500 m-0">
                                Size {item.size} • {item.color} • Qty {item.quantity}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-black">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-neutral-500 pt-2 flex items-center gap-1.5 m-0">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Tamper-evident MAHYAM atelier packaging
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
