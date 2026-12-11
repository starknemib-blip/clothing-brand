'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', { email });
      toast.success(data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-[#f4f4f4] border-t border-[#eeeeee]">
      <div className="container-xton max-w-2xl text-center">
        <span className="xton-sub-title">Get 15% Off First Order</span>
        <h2 className="xton-heading">Subscribe to Our Newsletter</h2>
        <p className="text-[15px] text-[#777777] mt-2">
          Sign up to receive exclusive deals, seasonal drops, and promo code <strong>MAHYAM15</strong>.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 h-12 bg-white border border-[#dddddd] px-4 text-sm text-black focus:border-[#f53f85] focus:outline-none"
          />
          <button type="submit" disabled={submitting} className="default-btn h-12 px-8 shrink-0">
            {submitting ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>
      </div>
    </section>
  );
}
