'use client';

import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Ananya Kapoor',
    role: 'Verified Buyer • Mumbai',
    quote:
      'The Valeria Silk Slip Dress fits like a dream and arrived within 48 hours. Fabric quality and stitching are far better than any mall brand.',
  },
  {
    name: 'Rohan Malhotra',
    role: 'Verified Buyer • New Delhi',
    quote:
      'Ordered the Lorenzo Wool Suit Jacket and Giza Cotton Shirt. True-to-size tailoring, zero wrinkles out of the box, and great packaging.',
  },
  {
    name: 'Meera Krishnan',
    role: 'Verified Buyer • Bengaluru',
    quote:
      'Easy checkout, fast delivery, and the wool coat is genuinely warm without feeling heavy. MAHYAM is now my go-to clothing store.',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container-xton">
        <div className="xton-section-title">
          <span className="xton-sub-title">Testimonials</span>
          <h2 className="xton-heading">What Clients Say About Us</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white p-8 shadow-luxury border border-[#f0f0f0] text-center hover:-translate-y-1 transition-transform duration-300"
            >
              <div className="flex justify-center gap-1 text-[#ffba0a] mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#ffba0a]" />
                ))}
              </div>
              <p className="text-[15px] text-black leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
              <div className="pt-4 border-t border-dashed border-[#eeeeee]">
                <h4 className="font-heading text-[18px] font-bold text-black">{t.name}</h4>
                <span className="text-xs font-semibold text-[#f53f85]">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
