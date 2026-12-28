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
  LocateFixed,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { getRealtimeSocket } from '@/lib/socket';
import { calculateDistanceKm, getCurrentLocationAddress } from '@/lib/capacitor';

const ORDER_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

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
  const [locatingMe, setLocatingMe] = useState(false);
  const [myLocation, setMyLocation] = useState(null);
  const joinedOrderRef = useRef('');
  const autoLoadedRef = useRef(false);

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

  // Load logged-in customer's own orders for one-tap tracking and auto-select latest order
  useEffect(() => {
    if (!isAuthenticated) {
      setMyOrders([]);
      return;
    }
    api
      .get('/orders/my-orders')
      .then(({ data }) => {
        const recent = (data.orders || []).slice(0, 6);
        setMyOrders(recent);
        if (!urlOrder && !autoLoadedRef.current && recent.length > 0) {
          autoLoadedRef.current = true;
          const latestNum = recent[0].orderNumber;
          setOrderNumber(latestNum);
          fetchOrder(latestNum);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, urlOrder, fetchOrder]);

  // Subscribe to realtime updates + resilient 10s polling fallback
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

  const handleDetectMyLocation = async () => {
    setLocatingMe(true);
    try {
      const geo = await getCurrentLocationAddress();
      setMyLocation(geo);
      toast.success('Current location detected');
    } catch (err) {
      toast.error(err?.message || 'Could not detect your current location.');
    } finally {
      setLocatingMe(false);
    }
  };

  const stepIdx = order ? ORDER_STEPS.indexOf(order.orderStatus) : -1;
  const distanceFromMeKm =
    myLocation && order?.liveLocation?.lat != null && order?.liveLocation?.lng != null
      ? calculateDistanceKm(
          myLocation.latitude,
          myLocation.longitude,
          order.liveLocation.lat,
          order.liveLocation.lng
        )
      : null;

  const mapsUrl =
    order?.liveLocation?.lat != null && order?.liveLocation?.lng != null
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${order.liveLocation.lat},${order.liveLocation.lng}`
        )}`
      : null;

  return (
    <section className="py-8 sm:py-12 bg-[#fafafa] min-h-[75vh]">
      <div className="container-xton max-w-5xl">
        {/* Clean Header */}
        <div className="text-center mb-6 sm:mb-8">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f53f85] mb-1.5">
            Live Order Tracking
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-black m-0">
            Track Your Order
          </h1>
          <p className="text-sm text-[#777777] mt-1.5 max-w-md mx-auto mb-0">
            Check live parcel location, courier details, and estimated delivery time.
          </p>
        </div>

        {/* Search Box */}
        <form
          onSubmit={handleTrack}
          className="flex flex-col sm:flex-row gap-2.5 bg-white p-3 rounded-2xl border border-[#eeeeee] shadow-[0_6px_24px_rgba(0,0,0,0.04)] max-w-2xl mx-auto"
        >
          <input
            type="text"
            required
            placeholder="Enter Order Number (e.g. MA-261204-7392)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="flex-1 h-12 rounded-xl bg-[#fafafa] border border-[#e8e8e8] px-4 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 px-6 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shrink-0"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Locating...' : 'Track Order'}
          </button>
        </form>

        {/* Quick Order Switcher (only real customer orders or sign-in prompt) */}
        <div className="mt-4 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 text-xs">
          {myOrders.length > 0 ? (
            <>
              <span className="text-[#777777] font-semibold">Your Orders:</span>
              {myOrders.map((o) => (
                <button
                  key={o._id}
                  type="button"
                  onClick={() => quickSelectOrder(o.orderNumber)}
                  className={`px-3.5 py-1.5 rounded-full border font-semibold transition-colors ${
                    order?.orderNumber === o.orderNumber
                      ? 'bg-[#f53f85] text-white border-[#f53f85]'
                      : 'bg-white border-[#e5e5e5] text-black hover:border-[#f53f85]'
                  }`}
                >
                  {o.orderNumber} • {o.orderStatus}
                </button>
              ))}
            </>
          ) : !isAuthenticated ? (
            <Link
              href="/auth?from=%2Ftrack-order"
              className="text-xs font-semibold text-[#f53f85] hover:underline"
            >
              Sign in to view and track your orders automatically →
            </Link>
          ) : null}
        </div>

        {/* Live Tracking Dashboard */}
        {order && (
          <div className="mt-8 space-y-5">
            {/* Top Status & Progress Card */}
            <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#f0f0f0]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wider text-[#f53f85] font-bold">
                      {order.orderNumber}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      <Radio className="w-3 h-3 animate-pulse" />
                      {socketLive ? 'Live Tracking' : 'Auto-Syncing'}
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-black mt-1.5 mb-0">
                    {order.orderStatus}
                  </h2>
                  <p className="text-xs text-[#666666] mt-1.5 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e8e8e8] bg-[#fafafa] text-xs font-semibold text-black hover:border-[#f53f85] transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-[#888888] m-0">Total</p>
                    <p className="font-heading text-xl font-bold text-black m-0">
                      {formatINR(order.totalAmount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* 5-Stage Progress Stepper */}
              {order.orderStatus !== 'Cancelled' && (
                <div className="pt-5">
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {ORDER_STEPS.map((st, idx) => {
                      const completed = idx <= stepIdx;
                      const active = idx === stepIdx;
                      return (
                        <div key={st} className="text-center">
                          <div
                            className={`h-2 rounded-full mb-2 transition-all ${
                              completed ? 'bg-[#f53f85]' : 'bg-[#ececec]'
                            } ${active ? 'animate-pulse' : ''}`}
                          />
                          <span
                            className={`block text-[10px] sm:text-xs font-semibold leading-tight ${
                              completed ? 'text-black' : 'text-[#999999]'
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

            {/* Live Location & Current GPS Distance Card */}
            <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#fff0f6] border border-[#f53f85]/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#f53f85]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#888888] font-semibold m-0">
                      Current Parcel Location
                    </p>
                    <p className="text-base sm:text-lg font-bold text-black mt-0.5 mb-0">
                      {order.liveLocation?.address || 'MAHYAM Atelier, Mumbai'}
                    </p>
                    <p className="text-xs text-[#666666] mt-1 mb-0">
                      From {order.originLocation?.label || 'MAHYAM Atelier, Mumbai'} →{' '}
                      {order.shippingAddress?.city}, {order.shippingAddress?.state}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDetectMyLocation}
                    disabled={locatingMe}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#f53f85]/35 bg-[#fff0f6] text-[#f53f85] hover:bg-[#f53f85] hover:text-white text-xs font-semibold transition-colors disabled:opacity-60"
                  >
                    {locatingMe ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LocateFixed className="w-3.5 h-3.5" />
                    )}
                    {locatingMe ? 'Locating...' : 'My Current Location'}
                  </button>

                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] text-black hover:border-black text-xs font-semibold transition-colors"
                    >
                      View on Maps <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Distance & Current GPS Confirmation Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#f2f2f2]">
                <div className="bg-[#fafafa] border border-[#eeeeee] rounded-xl px-4 py-3">
                  <span className="block text-[10px] uppercase tracking-wider text-[#888888] font-semibold">
                    Distance to Delivery Address
                  </span>
                  <strong className="text-sm text-black">
                    {order.orderStatus === 'Delivered'
                      ? 'Delivered at destination'
                      : typeof order.distanceRemainingKm === 'number'
                      ? `${order.distanceRemainingKm} km remaining`
                      : order.courier?.etaText || 'In transit'}
                  </strong>
                </div>

                <div className="bg-[#fafafa] border border-[#eeeeee] rounded-xl px-4 py-3">
                  <span className="block text-[10px] uppercase tracking-wider text-[#888888] font-semibold">
                    Your Current Location
                  </span>
                  {myLocation ? (
                    <div className="text-xs text-black font-semibold mt-0.5">
                      <span>{myLocation.displayName || `${myLocation.city}, ${myLocation.state}`}</span>
                      {distanceFromMeKm !== null && (
                        <span className="block text-[#f53f85] mt-0.5">
                          Parcel is ~{distanceFromMeKm} km from you right now
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-[#666666]">
                      Tap &ldquo;My Current Location&rdquo; to check live distance from you
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Timeline & Courier Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Timeline */}
              <div className="lg:col-span-7 bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)] space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-black flex items-center gap-2 m-0">
                    <Navigation className="w-4 h-4 text-[#f53f85]" /> Shipment Timeline
                  </h3>
                  <span className="text-xs text-[#777777]">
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
                          <span className="text-[11px] text-[#888888]">
                            {new Date(ev.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                        {ev.note && (
                          <p className="text-xs text-[#666666] mt-0.5 mb-0">{ev.note}</p>
                        )}
                        {ev.location && (
                          <p className="text-[11px] text-[#f53f85] font-semibold mt-1 mb-0 flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {ev.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Courier Card + Items */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)] space-y-4">
                  <h3 className="font-heading text-lg font-bold text-black flex items-center gap-2 m-0">
                    <Truck className="w-4 h-4 text-[#f53f85]" /> Courier Details
                  </h3>
                  <div className="bg-[#fafafa] border border-[#eeeeee] rounded-xl p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#777777]">Courier Partner</span>
                      <strong className="text-black text-right">{order.courier?.partner}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#777777]">Delivery Executive</span>
                      <strong className="text-black text-right">{order.courier?.name}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#777777]">Vehicle</span>
                      <strong className="text-black text-right">{order.courier?.vehicle}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#777777]">Destination</span>
                      <strong className="text-black text-right">
                        {order.shippingAddress?.city}, {order.shippingAddress?.state}
                      </strong>
                    </div>
                  </div>

                  {order.courier?.phone && (
                    <a
                      href={`tel:${order.courier.phone.replace(/\s+/g, '')}`}
                      className="w-full h-11 rounded-xl border border-black text-black hover:bg-[#f53f85] hover:border-[#f53f85] hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Courier ({order.courier.phone})
                    </a>
                  )}
                </div>

                {order.items?.length > 0 && (
                  <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)] space-y-3">
                    <h3 className="font-heading text-base font-bold text-black flex items-center gap-2 m-0">
                      <Package className="w-4 h-4 text-[#f53f85]" /> Parcel Contents (
                      {order.items.length})
                    </h3>
                    <div className="divide-y divide-[#f0f0f0]">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="py-2.5 flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-14 rounded-lg object-cover bg-[#f5f5f5]"
                          />
                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/product/${item.slug}`}
                              className="text-xs font-bold text-black hover:text-[#f53f85] line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <p className="text-[11px] text-[#777777] m-0">
                              Size {item.size} • {item.color} • Qty {item.quantity}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-black">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#666666] pt-2 flex items-center gap-1.5 m-0">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Tamper-evident MAHYAM packaging
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
