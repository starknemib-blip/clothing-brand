'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, MapPin, Heart, Package, Trash2, Plus, LogOut, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/common/ProductCard';
import PageTitle from '@/components/common/PageTitle';

const ORDER_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function AccountPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'profile';

  const { user, setUser, refreshUser, logout } = useAuth();
  const [orders, setOrders] = useState([]);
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
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setProfileForm((f) => ({ ...f, name: user.name || '', phone: user.phone || '' }));
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: profileForm.name, phone: profileForm.phone };
      if (profileForm.password) payload.password = profileForm.password;
      const { data } = await api.put('/auth/profile', payload);
      setUser((prev) => ({ ...prev, ...data.user }));
      setProfileForm((f) => ({ ...f, password: '' }));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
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
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      setUser((prev) => ({ ...prev, addresses: data.addresses }));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
    { id: 'wishlist', label: `Wishlist (${user?.wishlist?.length || 0})`, icon: Heart },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
  ];

  return (
    <>
      <PageTitle title={`My Account — ${user?.name || ''}`} breadcrumb="My Account" />

      <section className="py-12 lg:py-16 bg-white">
        <div className="container-luxury grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Nav */}
          <aside className="lg:col-span-3">
            <nav className="border border-stoneWarm divide-y divide-stoneWarm bg-ivory/40">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => router.replace(`/account?tab=${id}`, { scroll: false })}
                  className={`w-full px-5 py-4 text-left flex items-center gap-3 text-sm font-semibold transition-colors ${
                    activeTab === id
                      ? 'bg-[#f53f85] text-white'
                      : 'text-black hover:bg-[#f8f8f8] hover:text-[#f53f85]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === id ? 'text-white' : 'text-[#f53f85]'}`} />
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={logout}
                className="w-full px-5 py-4 text-left flex items-center gap-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <div className="border border-stoneWarm p-7 sm:p-9 max-w-2xl">
                <h2 className="font-serif text-3xl text-obsidian mb-6">Personal Details</h2>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="text-xs uppercase tracking-editorial text-neutral-500 block mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="input-luxury"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-editorial text-neutral-500 block mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="input-luxury bg-ivory text-neutral-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-editorial text-neutral-500 block mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="input-luxury"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-editorial text-neutral-500 block mb-1.5">
                      New Password (optional)
                    </label>
                    <input
                      type="password"
                      minLength={6}
                      placeholder="Leave blank to keep current password"
                      value={profileForm.password}
                      onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                      className="input-luxury"
                    />
                  </div>
                  <button type="submit" disabled={saving} className="btn-luxury">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="font-serif text-3xl text-obsidian">Order History &amp; Tracking</h2>
                {orders.length === 0 ? (
                  <div className="bg-ivory p-12 text-center border border-stoneWarm">
                    <p className="font-serif text-2xl text-obsidian">No orders placed yet</p>
                    <Link href="/shop" className="btn-luxury mt-5">
                      Explore Collection
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => {
                    const stepIdx = ORDER_STEPS.indexOf(order.orderStatus);
                    return (
                      <div key={order._id} className="border border-stoneWarm p-6 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stoneWarm">
                          <div>
                            <p className="text-xs uppercase tracking-editorial text-champagne font-semibold">
                              {order.orderNumber}
                            </p>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
                              {order.trackingNumber && ` • Tracking: ${order.trackingNumber}`}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="px-3 py-1 bg-ivory text-xs uppercase tracking-wider font-medium text-obsidian border border-stoneWarm">
                              {order.orderStatus}
                            </span>
                            <Link
                              href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#f53f85] text-white text-xs font-semibold uppercase tracking-wider hover:bg-black transition-colors"
                            >
                              <MapPin className="w-3.5 h-3.5" /> Track Live
                            </Link>
                            <span className="font-serif text-2xl font-medium text-obsidian">
                              {formatINR(order.totalAmount)}
                            </span>
                          </div>
                        </div>

                        {/* Progress Tracker */}
                        {order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Payment Pending' && (
                          <div className="grid grid-cols-5 gap-2 pt-1">
                            {ORDER_STEPS.map((st, idx) => (
                              <div key={st} className="text-center">
                                <div
                                  className={`h-1.5 mb-2 ${
                                    idx <= stepIdx ? 'bg-champagne' : 'bg-stoneWarm'
                                  }`}
                                />
                                <span
                                  className={`text-[10px] uppercase tracking-wider ${
                                    idx <= stepIdx ? 'text-obsidian font-semibold' : 'text-neutral-400'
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
                            <div key={idx} className="flex items-center gap-4">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-14 h-18 object-cover bg-ivory"
                              />
                              <div className="flex-1 min-w-0">
                                <Link
                                  href={`/product/${item.slug}`}
                                  className="font-serif text-lg text-obsidian hover:text-champagne"
                                >
                                  {item.name}
                                </Link>
                                <p className="text-xs text-neutral-500">
                                  Size {item.size} • {item.color} • Qty {item.quantity}
                                </p>
                              </div>
                              <span className="text-sm font-semibold">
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

            {activeTab === 'wishlist' && (
              <div>
                <h2 className="font-serif text-3xl text-obsidian mb-6">Saved Wishlist</h2>
                {!user?.wishlist?.length ? (
                  <div className="bg-ivory p-12 text-center border border-stoneWarm">
                    <p className="font-serif text-2xl text-obsidian">Your wishlist is empty</p>
                    <Link href="/shop" className="btn-luxury mt-5">
                      Discover Pieces
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {user.wishlist.map((p, idx) =>
                      typeof p === 'object' ? (
                        <ProductCard key={p._id} product={p} index={idx} />
                      ) : null
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-8">
                <h2 className="font-serif text-3xl text-obsidian">Saved Addresses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(user?.addresses || []).map((addr) => (
                    <div
                      key={addr._id}
                      className="border border-stoneWarm p-5 bg-ivory/40 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] uppercase tracking-editorial text-champagne font-semibold">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-obsidian">
                              <CheckCircle2 className="w-3.5 h-3.5 text-champagne" /> Default
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-obsidian mt-2">{addr.fullName}</p>
                        <p className="text-xs text-neutral-600 mt-1">
                          {addr.line1} {addr.line2}
                        </p>
                        <p className="text-xs text-neutral-600">
                          {addr.city}, {addr.state} — {addr.postalCode}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">{addr.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs text-red-600 hover:underline self-start"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddAddress}
                  className="border border-stoneWarm p-6 sm:p-8 space-y-4"
                >
                  <h3 className="font-serif text-2xl text-obsidian flex items-center gap-2">
                    <Plus className="w-4 h-4 text-champagne" /> Add New Address
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Label (Home / Office)"
                      value={addressForm.label}
                      onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone *"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      type="text"
                      required
                      placeholder="PIN Code *"
                      value={addressForm.postalCode}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, postalCode: e.target.value })
                      }
                      className="input-luxury"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Address Line 1 *"
                      value={addressForm.line1}
                      onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                      className="input-luxury sm:col-span-2"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State *"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="input-luxury"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-neutral-600">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, isDefault: e.target.checked })
                      }
                    />
                    Set as default shipping address
                  </label>
                  <button type="submit" className="btn-luxury">
                    Save Address
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
