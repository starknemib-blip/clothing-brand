'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

const SIZE_ROWS = [
  { size: 'XS', chest: '32–34"', waist: '25–27"', hip: '35–37"', eu: '34 / 44' },
  { size: 'S', chest: '35–37"', waist: '28–30"', hip: '38–40"', eu: '36 / 46' },
  { size: 'M', chest: '38–40"', waist: '31–33"', hip: '41–43"', eu: '38 / 48' },
  { size: 'L', chest: '41–43"', waist: '34–36"', hip: '44–46"', eu: '40 / 50' },
  { size: 'XL', chest: '44–46"', waist: '37–39"', hip: '47–49"', eu: '42 / 52' },
  { size: 'XXL', chest: '47–49"', waist: '40–42"', hip: '50–52"', eu: '44 / 54' },
];

export default function SizeGuideModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60"
          />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="relative bg-white w-full max-w-2xl p-6 sm:p-8 shadow-luxury z-10 max-h-[85vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-0 right-0 w-9 h-9 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-heading text-2xl font-bold text-black text-center mb-2">
              Size Guide
            </h3>
            <p className="text-xs text-[#777777] text-center mb-5">
              This is an approximate conversion table to help you find your ideal MAHYAM fit.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-sm border border-[#eeeeee]">
                <thead>
                  <tr className="bg-[#f8f8f8] text-black font-bold">
                    <th className="py-3 px-4 border border-[#eeeeee]">Size</th>
                    <th className="py-3 px-4 border border-[#eeeeee]">Chest</th>
                    <th className="py-3 px-4 border border-[#eeeeee]">Waist</th>
                    <th className="py-3 px-4 border border-[#eeeeee]">Hips</th>
                    <th className="py-3 px-4 border border-[#eeeeee]">EU</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_ROWS.map((row) => (
                    <tr key={row.size} className="hover:bg-[#fafafa]">
                      <td className="py-2.5 px-4 border border-[#eeeeee] font-bold text-[#f53f85]">
                        {row.size}
                      </td>
                      <td className="py-2.5 px-4 border border-[#eeeeee] text-[#555555]">
                        {row.chest}
                      </td>
                      <td className="py-2.5 px-4 border border-[#eeeeee] text-[#555555]">
                        {row.waist}
                      </td>
                      <td className="py-2.5 px-4 border border-[#eeeeee] text-[#555555]">
                        {row.hip}
                      </td>
                      <td className="py-2.5 px-4 border border-[#eeeeee] text-[#777777]">
                        {row.eu}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
