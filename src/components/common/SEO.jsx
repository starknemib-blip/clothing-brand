'use client';

import { useEffect } from 'react';

export default function SEO({ title, description }) {
  useEffect(() => {
    const brand = 'MAHYAM';
    document.title = title ? `${title} | ${brand}` : `${brand} | Luxury Clothing Brand`;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);

  return null;
}
