'use client';

import { useState, useEffect } from 'react';
import { Link } from '@/lib/router';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PromoCountdownSection({ banner }) {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 4, hours: 14, mins: 38, secs: 22 });

  useEffect(() => {
    const target = Date.now() + 4 * 86400000 + 14 * 3600000 + 38 * 60000;
    const interval = setInterval(() => {
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        mins: Math.floor((diff / 60000) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const code = banner?.badge || 'MAHYAM20';
  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    toast.success(`Coupon ${code} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      className="relative py-20 lg:py-24 bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: `url(${
          banner?.imageUrl ||
          'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1800&q=85'
        })`,
      }}
    >
      <div className="absolute inset-0 bg-black/25" />

      <div className="container-xton relative z-10 flex justify-center lg:justify-end">
        {/* Exact Xton .offer-content double-border white card */}
        <div className="w-full max-w-[540px] border border-white rounded-[5px] p-2.5">
          <div className="bg-white rounded-[5px] py-12 px-6 sm:px-10 text-center">
            <span className="block text-[15px] font-semibold text-[#f53f85] mb-2">
              Limited Time Offer!
            </span>
            <h2 className="font-heading text-[38px] sm:text-[46px] font-bold text-black leading-none">
              -20% OFF
            </h2>
            <p className="text-[15px] text-[#777777] mt-3">
              Get The Best Deals Now on Seasonal Favorites
            </p>

            {/* Compact Countdown */}
            <div className="mt-5 flex items-center justify-center gap-3">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hrs', value: timeLeft.hours },
                { label: 'Min', value: timeLeft.mins },
                { label: 'Sec', value: timeLeft.secs },
              ].map((u) => (
                <div
                  key={u.label}
                  className="bg-[#f8f8f8] border border-[#eeeeee] w-14 py-2 text-center"
                >
                  <span className="block font-heading text-xl font-bold text-black leading-none">
                    {String(u.value).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-[#777777]">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to={banner?.ctaLink || '/shop'} className="default-btn">
                Discover Now
              </Link>
              <button
                type="button"
                onClick={handleCopy}
                className="optional-btn px-4 py-2.5 text-xs"
              >
                Code: <strong>{code}</strong>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
