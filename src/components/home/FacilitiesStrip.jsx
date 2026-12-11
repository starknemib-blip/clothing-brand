'use client';

import { Truck, RotateCcw, RefreshCw, Percent, ShieldCheck, Headphones } from 'lucide-react';

const FACILITIES = [
  { icon: Truck, title: 'Free Shipping Worldwide' },
  { icon: RotateCcw, title: 'Easy Return Policy' },
  { icon: RefreshCw, title: '7 Day Exchange Policy' },
  { icon: Percent, title: 'Weekend Discount Coupon' },
  { icon: ShieldCheck, title: 'Secure Payment Methods' },
  { icon: Headphones, title: '24/7 Customer Support' },
];

export default function FacilitiesStrip() {
  return (
    <section className="py-16 bg-white">
      <div className="container-xton">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {FACILITIES.map(({ icon: Icon, title }) => (
            <div key={title} className="group text-center">
              {/* Exact Xton .single-facility-box circle well */}
              <div className="w-[116px] h-[116px] mx-auto rounded-full bg-[#f5f5f5] group-hover:bg-[#f53f85] text-black group-hover:text-white flex items-center justify-center transition-colors duration-300">
                <Icon className="w-10 h-10 -mt-3 stroke-[1.6]" />
              </div>
              <h3 className="font-heading text-[16px] font-bold text-black bg-white relative z-10 -mt-6 pt-3 leading-snug">
                {title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
