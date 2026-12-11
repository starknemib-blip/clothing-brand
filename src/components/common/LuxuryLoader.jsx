'use client';

import { motion } from 'framer-motion';

export default function LuxuryLoader({ label = 'Curating collection...' }) {
  return (
    <div className="min-h-[45vh] flex flex-col items-center justify-center gap-5 py-16">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
          className="absolute inset-0 border border-stoneWarm border-t-champagne rounded-full"
        />
        <span className="font-serif text-lg tracking-widest text-obsidian">M</span>
      </div>
      <p className="text-[11px] uppercase tracking-luxury text-neutral-500">{label}</p>
    </div>
  );
}
