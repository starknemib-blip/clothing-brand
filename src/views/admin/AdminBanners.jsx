'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import SEO from '../../components/common/SEO';

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({
    eyebrow: '',
    title: '',
    subtitle: '',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    imageUrl: '',
    placement: 'hero',
    badge: '',
  });

  const load = () =>
    api
      .get('/banners/all')
      .then(({ data }) => setBanners(data.banners || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/banners', form);
      toast.success('Banner published');
      setForm({
        eyebrow: '',
        title: '',
        subtitle: '',
        ctaText: 'Shop Now',
        ctaLink: '/shop',
        imageUrl: '',
        placement: 'hero',
        badge: '',
      });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleBanner = async (b) => {
    try {
      await api.put(`/banners/${b._id}`, { isActive: !b.isActive });
      toast.success('Banner visibility updated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await api.delete(`/banners/${id}`);
      toast.success('Banner deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Homepage Banners" />
      <div className="space-y-8">
        <div>
          <span className="section-eyebrow">Editorial Merchandising</span>
          <h1 className="font-serif text-4xl text-obsidian">Homepage Banners</h1>
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-white border border-stoneWarm p-6 shadow-card grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <select
            value={form.placement}
            onChange={(e) => setForm({ ...form, placement: e.target.value })}
            className="input-luxury"
          >
            <option value="hero">Hero Slider</option>
            <option value="seasonal">Seasonal Collection</option>
            <option value="promo">Promo Countdown Banner</option>
          </select>
          <input
            type="text"
            placeholder="Eyebrow (e.g. SPRING 2026)"
            value={form.eyebrow}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Badge / Promo Code"
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            required
            placeholder="Headline *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-luxury md:col-span-2"
          />
          <input
            type="text"
            placeholder="CTA Text (Shop Now)"
            value={form.ctaText}
            onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="input-luxury md:col-span-2"
          />
          <input
            type="text"
            placeholder="CTA Link (/shop)"
            value={form.ctaLink}
            onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
            className="input-luxury"
          />
          <input
            type="url"
            required
            placeholder="Editorial Photography Image URL *"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="input-luxury md:col-span-2"
          />
          <button type="submit" className="btn-luxury">
            <Plus className="w-4 h-4" /> Add Banner
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <div key={b._id} className="bg-white border border-stoneWarm overflow-hidden shadow-card">
              <div className="relative h-48 bg-obsidian">
                <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover opacity-80" />
                <span className="absolute top-3 left-3 bg-obsidian/80 text-champagne text-[10px] uppercase tracking-editorial px-2.5 py-1">
                  {b.placement}
                </span>
              </div>
              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl text-obsidian">{b.title}</h3>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{b.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBanner(b)}
                    className={`text-xs px-2.5 py-1 ${
                      b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                    }`}
                  >
                    {b.isActive ? 'Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
                    className="text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
