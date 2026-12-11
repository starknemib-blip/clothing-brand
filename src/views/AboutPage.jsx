'use client';

import { Link } from '@/lib/router';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';
import FacilitiesStrip from '../components/home/FacilitiesStrip';

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About Us"
        description="Discover MAHYAM Clothing Brand."
      />
      <PageTitle title="About Us" breadcrumb="About Us" />

      <section className="py-20 bg-white">
        <div className="container-luxury grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <img
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1100&q=85"
            alt="Atelier Craft"
            className="aspect-[4/5] w-full object-cover bg-ivory"
          />
          <div className="space-y-6">
            <h2 className="font-serif text-4xl text-obsidian">Our Three Pillars</h2>
            <div className="space-y-5 text-sm text-neutral-600 leading-relaxed">
              <div>
                <h3 className="font-serif text-2xl text-obsidian mb-1">01. Noble Fibres Only</h3>
                <p>
                  We weave exclusively with Grade-6A mulberry silk, Italian Super 130s virgin wool,
                  Belgian flax linen, and GOTS-certified organic cotton.
                </p>
              </div>
              <div>
                <h3 className="font-serif text-2xl text-obsidian mb-1">02. Numbered Small Batches</h3>
                <p>
                  Zero overproduction. Each silhouette is cut and hand-finished in limited atelier
                  editions to preserve artisanal excellence and eliminate textile waste.
                </p>
              </div>
              <div>
                <h3 className="font-serif text-2xl text-obsidian mb-1">03. Effortless Longevity</h3>
                <p>
                  Every coat, dress, and shirt is engineered to drape better with each passing year —
                  creating an heirloom wardrobe free from fleeting trends.
                </p>
              </div>
            </div>
            <Link to="/shop" className="btn-luxury">
              Explore The Collection
            </Link>
          </div>
        </div>
      </section>
      <FacilitiesStrip />
    </>
  );
}
