'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  MapPin,
  Heart,
  Package,
  Trash2,
  Plus,
  LogOut,
  CheckCircle2,
  Eye,
  EyeOff,
  ShoppingBag,
  ChevronRight,
  LocateFixed,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { getCurrentLocationAddress } from '@/lib/capacitor';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/common/ProductCard';

const ORDER_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function AccountPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'orders';

  const { user, setUser, refreshUser, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [locatingAddress, setLocatingAddress] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    password: '',
  });
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshUser();
    setLoadingOrders(true);
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setProfileForm((f) => ({ ...f, name: user.name || '', phone: user.phone || '' }));
      setAddressForm((f) => ({
        ...f,
        fullName: f.fullName || user.name || '',
        phone: f.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
      };
      if (profileForm.password) payload.password = profileForm.password;
      const { data } = await api.put('/auth/profile', payload);
      setUser((prev) => ({ ...prev, ...data.user }));
      setProfileForm((f) => ({ ...f, password: '' }));
      setShowPassword(false);
      toast.success(data.message || 'Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDetectAddressLocation = async () => {
    setLocatingAddress(true);
    try {
      const geo = await getCurrentLocationAddress();
      setAddressForm((prev) => ({
        ...prev,
        line1: geo.line1 || prev.line1,
        line2: geo.line2 || prev.line2,
        city: geo.city || prev.city,
        state: geo.state || prev.state,
        postalCode: geo.postalCode || prev.postalCode,
      }));
      toast.success('Address filled from your current location');
    } catch (err) {
      toast.error(err?.message || 'Unable to detect your current location.');
    } finally {
      setLocatingAddress(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/addresses', addressForm);
      setUser((prev) => ({ ...prev, addresses: data.addresses }));
      setAddressForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        line1: '',
        line2: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
      setShowAddAddress(false);
      toast.success(data.message || 'Address saved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      setUser((prev) => ({ ...prev, addresses: data.addresses }));
      toast.success(data.message || 'Address removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const initials = (user?.name || 'M')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const wishlistCount = user?.wishlist?.length || 0;
  const addressCount = user?.addresses?.length || 0;

  const tabs = [
    { id: 'orders', label: 'Orders', count: orders.length, icon: Package },
    { id: 'wishlist', label: 'Wishlist', count: wishlistCount, icon: Heart },
    { id: 'addresses', label: 'Addresses', count: addressCount, icon: MapPin },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const selectTab = (id) => {
    router.replace(`/account?tab=${id}`, { scroll: false });
  };

  return (
    <section className="min-h-[75vh] bg-[#fafafa] py-6 sm:py-10">
      <div className="container-xton max-w-5xl">
        {/* Clean Profile Header Card */}
        <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(0,0,0,0.04)] mb-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#f53f85] text-white font-heading font-bold text-lg sm:text-xl flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <h1 className="font-heading text-lg sm:text-2xl font-bold text-black truncate m-0">
                  {user?.name || 'My Account'}
                </h1>
                <p className="text-xs sm:text-sm text-[#777777] truncate mt-0.5 mb-0">
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Simple Horizontal Pill Tabs */}
        <div
          role="tablist"
          aria-label="Account sections"
          className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar"
        >
          {tabs.map(({ id, label, count, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => selectTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 border ${
                  isActive
                    ? 'bg-[#f53f85] text-white border-[#f53f85] shadow-sm'
                    : 'bg-white text-black border-[#e8e8e8] hover:border-[#f53f85] hover:text-[#f53f85]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                      isActive ? 'bg-white/25 text-white' : 'bg-[#f4f4f5] text-[#555555]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div>
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {loadingOrders ? (
                <div className="bg-white border border-[#eeeeee] rounded-2xl p-10 text-center">
                  <div className="w-7 h-7 border-2 border-[#f53f85] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-[#777777] m-0">Loading your orders...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-[#eeeeee] rounded-2xl p-10 sm:p-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#fff0f6] text-[#f53f85] flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-black m-0">No orders yet</h2>
                  <p className="text-sm text-[#777777] mt-1.5 mb-6 max-w-xs mx-auto">
                    Explore our latest collections and place your first order.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold transition-colors"
                  >
                    Start Shopping <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const stepIdx = ORDER_STEPS.indexOf(order.orderStatus);
                  return (
                    <div
                      key={order._id}
                      className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_16px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#f0f0f0]">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-[#f53f85] font-bold m-0">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-[#777777] mt-1 mb-0">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                            {order.trackingNumber && ` • ${order.trackingNumber}`}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 rounded-full bg-[#f5f5f5] text-xs font-semibold text-black">
                            {order.orderStatus}
                          </span>
                          <Link
                            href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f53f85] text-white text-xs font-semibold hover:bg-black transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5" /> Track
                          </Link>
                          <span className="font-heading text-lg font-bold text-black">
                            {formatINR(order.totalAmount)}
                          </span>
                        </div>
                      </div>

                      {order.orderStatus !== 'Cancelled' &&
                        order.orderStatus !== 'Payment Pending' && (
                          <div className="grid grid-cols-5 gap-1.5">
                            {ORDER_STEPS.map((st, idx) => (
                              <div key={st} className="text-center">
                                <div
                                  className={`h-1.5 rounded-full mb-1.5 ${
                                    idx <= stepIdx ? 'bg-[#f53f85]' : 'bg-[#ececec]'
                                  }`}
                                />
                                <span
                                  className={`text-[10px] leading-tight block ${
                                    idx <= stepIdx
                                      ? 'text-black font-semibold'
                                      : 'text-[#999999]'
                                  }`}
                                >
                                  {st}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                      <div className="space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3.5">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-14 h-16 rounded-lg object-cover bg-[#f5f5f5] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/product/${item.slug}`}
                                className="text-sm font-semibold text-black hover:text-[#f53f85] line-clamp-1"
                              >
                                {item.name}
                              </Link>
                              <p className="text-xs text-[#777777] mt-0.5 mb-0">
                                Size {item.size} • {item.color} • Qty {item.quantity}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-black shrink-0">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div>
              {!wishlistCount ? (
                <div className="bg-white border border-[#eeeeee] rounded-2xl p-10 sm:p-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#fff0f6] text-[#f53f85] flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-black m-0">
                    Your wishlist is empty
                  </h2>
                  <p className="text-sm text-[#777777] mt-1.5 mb-6 max-w-xs mx-auto">
                    Tap the heart icon on any style to save it here for later.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold transition-colors"
                  >
                    Explore Styles <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {user.wishlist.map((p, idx) =>
                    typeof p === 'object' ? (
                      <ProductCard key={p._id} product={p} index={idx} />
                    ) : null
                  )}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg sm:text-xl font-bold text-black m-0">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAddress((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f53f85] hover:bg-black text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {showAddAddress ? 'Close Form' : 'Add Address'}
                </button>
              </div>

              {showAddAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-6 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-black m-0">
                      New Delivery Address
                    </h3>
                    <button
                      type="button"
                      onClick={handleDetectAddressLocation}
                      disabled={locatingAddress}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#f53f85]/35 bg-[#fff0f6] text-[#f53f85] hover:bg-[#f53f85] hover:text-white transition-colors disabled:opacity-60"
                    >
                      {locatingAddress ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <LocateFixed className="w-3.5 h-3.5" />
                      )}
                      {locatingAddress ? 'Detecting...' : 'Use Current Location'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <input
                      type="text"
                      placeholder="Label (Home / Office)"
                      value={addressForm.label}
                      onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={addressForm.fullName}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, fullName: e.target.value })
                      }
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number *"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="PIN Code *"
                      value={addressForm.postalCode}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, postalCode: e.target.value })
                      }
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="House / Street / Area *"
                      value={addressForm.line1}
                      onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none sm:col-span-2"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State *"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#555555]">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, isDefault: e.target.checked })
                      }
                      className="accent-[#f53f85]"
                    />
                    Set as default shipping address
                  </label>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold transition-colors"
                  >
                    Save Address
                  </button>
                </form>
              )}

              {addressCount === 0 && !showAddAddress ? (
                <div className="bg-white border border-[#eeeeee] rounded-2xl p-10 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#fff0f6] text-[#f53f85] flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-black m-0">
                    No saved addresses
                  </h3>
                  <p className="text-sm text-[#777777] mt-1.5 mb-5">
                    Add your delivery address for faster 1-tap checkout.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Delivery Address
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(user?.addresses || []).map((addr) => (
                    <div
                      key={addr._id}
                      className="bg-white border border-[#eeeeee] rounded-2xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#fff0f6] text-[11px] uppercase tracking-wider text-[#f53f85] font-bold">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-black">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#f53f85]" /> Default
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-black mt-2.5 mb-1 text-sm">
                          {addr.fullName}
                        </p>
                        <p className="text-xs text-[#666666] m-0 leading-relaxed">
                          {addr.line1} {addr.line2}
                        </p>
                        <p className="text-xs text-[#666666] m-0">
                          {addr.city}, {addr.state} — {addr.postalCode}
                        </p>
                        <p className="text-xs text-[#777777] mt-1.5 mb-0">{addr.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline self-start"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-[#eeeeee] rounded-2xl p-5 sm:p-7 max-w-xl">
              <h2 className="font-heading text-xl font-bold text-black mb-5 mt-0">
                Personal Details
              </h2>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#333333] block mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#333333] block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full h-11 rounded-xl border border-[#eeeeee] bg-[#f4f4f5] px-3.5 text-sm text-[#777777] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#333333] block mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="+91 98765 43210"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#333333] block mb-1.5">
                    New Password{' '}
                    <span className="font-normal text-[#999999]">(optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      minLength={6}
                      placeholder="Leave blank to keep current password"
                      value={profileForm.password}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, password: e.target.value })
                      }
                      className="w-full h-11 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-3.5 pr-11 text-sm text-black focus:border-[#f53f85] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#888888] hover:text-black"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-[#f53f85] hover:bg-black text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
