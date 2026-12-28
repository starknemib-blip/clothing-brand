'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, AlertCircle, Tag, MapPin, LocateFixed, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { getCurrentLocationAddress } from '@/lib/capacitor';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import PageTitle from '@/components/common/PageTitle';
import PaymentBadges from '@/components/common/PaymentBadges';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const {
    items,
    subtotal,
    coupon,
    discountAmount,
    shippingCharge,
    total,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();

  const [paymentConfig, setPaymentConfig] = useState({ razorpayConfigured: true });
  const [couponInput, setCouponInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [detectedLabel, setDetectedLabel] = useState('');

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  const [address, setAddress] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '',
    email: user?.email || '',
    line1: defaultAddr?.line1 || '',
    line2: defaultAddr?.line2 || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'India',
  });

  useEffect(() => {
    if (user && !address.fullName) {
      const def = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      setAddress((prev) => ({
        ...prev,
        fullName: def?.fullName || user.name || '',
        phone: def?.phone || user.phone || '',
        email: user.email || '',
        line1: def?.line1 || '',
        line2: def?.line2 || '',
        city: def?.city || '',
        state: def?.state || '',
        postalCode: def?.postalCode || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    api
      .get('/orders/payment-config')
      .then(({ data }) => setPaymentConfig(data))
      .catch(() => {});
  }, []);

  const selectSavedAddress = (addr) => {
    setAddress({
      fullName: addr.fullName,
      phone: addr.phone,
      email: user?.email || '',
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
    });
    toast.success(`Selected ${addr.label || 'saved'} address`);
  };

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    try {
      const geo = await getCurrentLocationAddress();
      setAddress((prev) => ({
        ...prev,
        line1: geo.line1 || prev.line1,
        line2: geo.line2 || prev.line2,
        city: geo.city || prev.city,
        state: geo.state || prev.state,
        postalCode: geo.postalCode || prev.postalCode,
        country: geo.country || prev.country || 'India',
      }));
      const summary =
        geo.displayName || [geo.line1, geo.city, geo.state, geo.postalCode].filter(Boolean).join(', ');
      setDetectedLabel(summary);
      toast.success('Address filled from your current location');
    } catch (err) {
      toast.error(err?.message || 'Unable to detect your location.');
    } finally {
      setLocating(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to complete your order');
      router.push('/auth?from=%2Fcheckout');
      return;
    }
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setProcessing(true);
    try {
      const { data } = await api.post('/orders/checkout/razorpay', {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        shippingAddress: address,
        couponCode: coupon?.code || '',
      });

      if (!window.Razorpay) {
        toast.error('Razorpay script failed to load. Please refresh and try again.');
        setProcessing(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'MAHYAM',
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: '#f53f85' },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast('Payment cancelled. Order remains pending.');
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/orders/checkout/verify', {
              orderId: data.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            toast.success('Payment verified! Order confirmed.');
            try {
              sessionStorage.setItem('ma_last_order', JSON.stringify(verifyRes.data.order));
            } catch {}
            router.push(`/order-success/${verifyRes.data.order._id}`);
          } catch (verifyErr) {
            toast.error(verifyErr.message || 'Payment verification failed.');
            setProcessing(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed.');
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <PageTitle title="Checkout" breadcrumb="Checkout" />
        <div className="container-xton py-20 text-center">
          <h2 className="font-heading text-3xl font-bold text-black">Your cart is empty</h2>
          <Link href="/shop" className="default-btn mt-6">
            Return to Shop
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle title="Checkout" breadcrumb="Checkout" />

      <section className="py-16 bg-white">
        <div className="container-xton">
          {!isAuthenticated && (
            <div className="mb-8 p-5 bg-[#f8f8f8] border-t-[3px] border-[#f53f85] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-black font-medium m-0">
                Returning customer? Please sign in to proceed with checkout.
              </p>
              <Link href="/auth?from=%2Fcheckout" className="default-btn shrink-0">
                Login to Continue
              </Link>
            </div>
          )}

          {!paymentConfig.razorpayConfigured && (
            <div className="mb-8 p-4 bg-amber-50 border border-amber-300 flex items-start gap-3 text-sm text-amber-900">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-bold m-0 text-amber-900">Razorpay Keys Not Configured</p>
                <p className="text-xs mt-1 m-0 text-amber-800">
                  Add <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> in{' '}
                  <code>.env.local</code> to enable live Razorpay payments.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Billing & Shipping Details */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-14 before:h-[2px] before:bg-[#f53f85]">
                <h3 className="font-heading text-2xl font-bold text-black">
                  Billing &amp; Shipping Details
                </h3>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#f53f85]/35 bg-[#fff0f6] text-[#f53f85] hover:bg-[#f53f85] hover:text-white transition-colors disabled:opacity-60"
                >
                  {locating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LocateFixed className="w-3.5 h-3.5" />
                  )}
                  {locating ? 'Detecting Location...' : 'Use Current Location'}
                </button>
              </div>

              {detectedLabel && (
                <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Location detected:</strong> {detectedLabel}
                  </span>
                </div>
              )}

              {user?.addresses?.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-[#777777] mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#f53f85]" /> Saved Addresses
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.addresses.map((addr) => (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => selectSavedAddress(addr)}
                        className="text-left p-3.5 border border-[#eeeeee] hover:border-[#f53f85] bg-[#fafafa] transition-colors"
                      >
                        <p className="text-xs font-bold uppercase text-[#f53f85] m-0">{addr.label}</p>
                        <p className="text-sm font-bold text-black mt-1 m-0">{addr.fullName}</p>
                        <p className="text-xs text-[#777777] mt-0.5 m-0">
                          {addr.line1}, {addr.city} - {addr.postalCode}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="input-xton"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone *"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="input-xton"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  className="input-xton sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Street Address *"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="input-xton sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Apartment, Suite, Landmark (Optional)"
                  value={address.line2}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="input-xton sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="input-xton"
                />
                <input
                  type="text"
                  required
                  placeholder="State *"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="input-xton"
                />
                <input
                  type="text"
                  required
                  placeholder="PIN Code *"
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  className="input-xton"
                />
                <input
                  type="text"
                  required
                  placeholder="Country *"
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  className="input-xton"
                />
              </div>
            </div>

            {/* Your Order Summary */}
            <div className="lg:col-span-6">
              <h3 className="font-heading text-2xl font-bold text-black pb-2.5 mb-6 border-b border-[#eeeeee] relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-14 before:h-[2px] before:bg-[#f53f85]">
                Your Order
              </h3>

              <div className="border border-[#eeeeee]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#f8f8f8] border-b border-[#eeeeee] text-black font-bold">
                      <th className="py-3.5 px-5 text-left">Product</th>
                      <th className="py-3.5 px-5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eeeeee]">
                    {items.map((item) => (
                      <tr key={item.key}>
                        <td className="py-3.5 px-5 text-[#555555]">
                          <strong className="text-black">{item.name}</strong> ({item.size},{' '}
                          {item.color}) × {item.quantity}
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-black">
                          {formatINR(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className="py-3.5 px-5 font-bold text-black">Cart Subtotal</td>
                      <td className="py-3.5 px-5 text-right font-semibold">{formatINR(subtotal)}</td>
                    </tr>
                    {discountAmount > 0 && (
                      <tr className="text-emerald-700 font-semibold">
                        <td className="py-3.5 px-5">Discount ({coupon?.code})</td>
                        <td className="py-3.5 px-5 text-right">-{formatINR(discountAmount)}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-3.5 px-5 font-bold text-black">Shipping</td>
                      <td className="py-3.5 px-5 text-right">
                        {shippingCharge === 0 ? 'Free Shipping' : formatINR(shippingCharge)}
                      </td>
                    </tr>
                    <tr className="bg-[#f8f8f8]">
                      <td className="py-4 px-5 font-bold text-black text-base">Order Total</td>
                      <td className="py-4 px-5 text-right font-heading text-xl font-bold text-[#f53f85]">
                        {formatINR(total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Coupon Box */}
              <div className="mt-5">
                {coupon ? (
                  <div className="flex items-center justify-between bg-[#f8f8f8] border border-dashed border-[#f53f85] px-4 py-2.5 text-xs">
                    <span className="font-bold text-black flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#f53f85]" /> {coupon.code}
                    </span>
                    <button type="button" onClick={removeCoupon} className="text-red-600 font-bold">
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Have a coupon? (e.g. MAHYAM15)"
                      className="input-xton py-2.5 flex-1"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!couponInput.trim()) return;
                        try {
                          await applyCoupon(couponInput.trim());
                          setCouponInput('');
                        } catch (err) {
                          toast.error(err.message);
                        }
                      }}
                      className="optional-btn px-5 text-xs"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Payment Box */}
              <div className="mt-6 p-6 bg-[#f8f8f8] border border-[#eeeeee] space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#f53f85] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-heading text-base font-bold text-black m-0">
                      Razorpay Secure Payment (UPI / Cards / NetBanking)
                    </p>
                    <p className="text-xs text-[#777777] mt-1 m-0">
                      Your payment signature is verified cryptographically on our backend server
                      before your order is confirmed.
                    </p>
                    <PaymentBadges className="mt-3" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing || !isAuthenticated}
                  className="default-btn w-full py-3.5"
                >
                  {processing ? 'Opening Razorpay...' : `Place Order — ${formatINR(total)}`}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
