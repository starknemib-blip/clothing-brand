'use client';

import { Link } from '@/lib/router';
import { CheckCircle2 } from 'lucide-react';

export default function BrandStorySection() {
  return (
    <section className="py-16 lg:py-20 bg-[#f8f8f8]">
      <div className="container-xton grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="relative rounded-[5px] overflow-hidden shadow-card">
            <img
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=85"
              alt="About MAHYAM"
              loading="lazy"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-6">
          <span className="xton-sub-title">About MAHYAM</span>
          <h2 className="xton-heading mb-4">
            MAHYAM Offers You Modern Quality &amp; Everyday Style
          </h2>
          <p className="text-[15px] text-[#777777] leading-relaxed mb-4">
            We design contemporary clothing built around natural fabrics — mulberry silk, virgin
            wool, Egyptian cotton, and organic flax linen — tailored for all-day comfort and clean
            proportions.
          </p>
          <ul className="space-y-2.5 text-[15px] text-black font-semibold mb-7">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#f53f85]" />
              100% Ethically Sourced Natural Fabrics
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#f53f85]" />
              Pan-India Express Shipping &amp; Easy 30-Day Returns
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#f53f85]" />
              Verified Razorpay UPI, Card &amp; NetBanking Checkout
            </li>
          </ul>
          <Link to="/about" className="default-btn">
            More About Us
          </Link>
        </div>
      </div>
    </section>
  );
}
