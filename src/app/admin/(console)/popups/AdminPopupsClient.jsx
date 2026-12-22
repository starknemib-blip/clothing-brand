'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Upload,
  Eye,
  X,
  Check,
  Smartphone,
  Globe,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/client';
import OfferPopupCard from '@/components/mobile/OfferPopupCard';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  badge: 'LIMITED TIME OFFER',
  discountText: 'FLAT 20% OFF',
  imageUrl:
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=85',
  couponCode: 'MAHYAM20',
  ctaText: 'Shop Offer Now',
  ctaLink: '/shop?isFeatured=true',
  targetAudience: 'all',
  displayFrequency: 'once_per_session',
  delaySeconds: 2,
  priority: 10,
  isActive: true,
};

const QUICK_IMAGES = [
  {
    label: 'Editorial Silk',
    url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=85',
  },
  {
    label: 'Autumn Sale',
    url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1000&q=85',
  },
  {
    label: 'Modern Tailoring',
    url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85',
  },
  {
    label: 'Boutique Look',
    url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85',
  },
];

export default function AdminPopupsClient() {
  const [popups, setPopups] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewPopup, setPreviewPopup] = useState(null);

  const load = () => {
    api
      .get('/popups/all')
      .then(({ data }) => setPopups(data.popups || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('images', file);
      const { data } = await api.post('/uploads/images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = data?.images?.[0]?.url;
      if (url) {
        setForm((prev) => ({ ...prev, imageUrl: url }));
        toast.success('Popup image uploaded');
      }
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/popups/${editingId}`, form);
        toast.success('Offer popup updated! Customers will see the updated card.');
      } else {
        await api.post('/popups', form);
        toast.success('Offer popup card created & published!');
      }
      setForm(EMPTY_FORM);
      setEditingId('');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to save offer popup');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title || '',
      subtitle: p.subtitle || '',
      badge: p.badge || '',
      discountText: p.discountText || '',
      imageUrl: p.imageUrl || '',
      couponCode: p.couponCode || '',
      ctaText: p.ctaText || 'Shop Offer Now',
      ctaLink: p.ctaLink || '/shop',
      targetAudience: p.targetAudience || 'all',
      displayFrequency: p.displayFrequency || 'once_per_session',
      delaySeconds: p.delaySeconds ?? 2,
      priority: p.priority ?? 0,
      isActive: Boolean(p.isActive),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleActive = async (p) => {
    try {
      await api.put(`/popups/${p._id}`, { isActive: !p.isActive });
      toast.success(!p.isActive ? 'Popup is now LIVE on app & website' : 'Popup paused');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this offer popup card?')) return;
    try {
      await api.delete(`/popups/${id}`);
      toast.success('Offer popup deleted');
      if (editingId === id) {
        setEditingId('');
        setForm(EMPTY_FORM);
      }
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-eyebrow">App &amp; Website Promotions</span>
          <h1 className="font-serif text-4xl text-obsidian">Offer Popup Cards</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Control which promotional offer popup card appears when customers open the mobile app
            or website. The highest-priority active card is shown automatically.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId('');
              setForm(EMPTY_FORM);
            }}
            className="optional-btn py-2 px-4 text-xs"
          >
            <X className="w-4 h-4" /> Cancel Editing
          </button>
        )}
      </div>

      {/* Create / Edit Form + Live Mobile Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 bg-white border border-stoneWarm p-6 shadow-card space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-obsidian flex items-center gap-2 pb-2 border-b border-stoneWarm">
            <Sparkles className="w-4 h-4 text-[#f53f85]" />
            {editingId ? 'Edit Offer Popup Card' : 'Create New Offer Popup Card'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Badge Label
              </label>
              <input
                type="text"
                placeholder="e.g. APP EXCLUSIVE / FLASH SALE"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="input-luxury"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Discount Highlight
              </label>
              <input
                type="text"
                placeholder="e.g. FLAT 20% OFF"
                value={form.discountText}
                onChange={(e) => setForm({ ...form, discountText: e.target.value })}
                className="input-luxury"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
              Headline *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Festive Silk & Couture Edit — 20% Off"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-luxury"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
              Offer Description
            </label>
            <textarea
              rows={2}
              placeholder="Short details about the offer, minimum order, or collection..."
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="input-luxury"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Coupon Code
              </label>
              <input
                type="text"
                placeholder="MAHYAM20"
                value={form.couponCode}
                onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Button Text
              </label>
              <input
                type="text"
                placeholder="Shop Offer Now"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Button Link
              </label>
              <input
                type="text"
                placeholder="/shop?isFeatured=true"
                value={form.ctaLink}
                onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                className="input-luxury"
              />
            </div>
          </div>

          {/* Image URL + Upload + Quick Presets */}
          <div className="space-y-2">
            <label className="block text-[11px] uppercase font-bold text-neutral-500">
              Popup Card Banner Image
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                placeholder="Paste image URL or upload below..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="input-luxury flex-1"
              />
              <label className="optional-btn px-4 py-2.5 text-xs cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-neutral-500">Quick presets:</span>
              {QUICK_IMAGES.map((img) => (
                <button
                  key={img.label}
                  type="button"
                  onClick={() => setForm({ ...form, imageUrl: img.url })}
                  className="px-2.5 py-1 border border-stoneWarm bg-[#f8f8f8] hover:border-[#f53f85] text-black"
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          {/* Targeting, Frequency, Delay & Priority */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Show On
              </label>
              <select
                value={form.targetAudience}
                onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                className="input-luxury text-xs"
              >
                <option value="all">App &amp; Website</option>
                <option value="mobile_app">Mobile App Only</option>
                <option value="web">Website Only</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Frequency
              </label>
              <select
                value={form.displayFrequency}
                onChange={(e) => setForm({ ...form, displayFrequency: e.target.value })}
                className="input-luxury text-xs"
              >
                <option value="once_per_session">Once / Session</option>
                <option value="once_per_day">Once / Day</option>
                <option value="every_visit">Every Visit</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Delay (sec)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={form.delaySeconds}
                onChange={(e) => setForm({ ...form, delaySeconds: Number(e.target.value) })}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-bold text-neutral-500 mb-1">
                Priority
              </label>
              <input
                type="number"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                className="input-luxury"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-stoneWarm">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-obsidian cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#f53f85]"
              />
              Publish Immediately (Active)
            </label>

            <button type="submit" disabled={saving} className="btn-luxury px-7">
              {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Popup Changes'
                  : 'Create Offer Popup'}
            </button>
          </div>
        </form>

        {/* Live Mobile Card Preview */}
        <div className="xl:col-span-5 bg-[#f4f4f4] border border-stoneWarm p-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-[#f53f85]" /> Live App Popup Preview
            </span>
            <span className="text-[11px] text-neutral-500">Updates as you type</span>
          </div>
          <OfferPopupCard
            popup={{
              ...form,
              title: form.title || 'Unlock 20% Off Our Seasonal Couture Edit',
              subtitle:
                form.subtitle ||
                'Preview how your offer popup card will appear when customers open the app.',
            }}
            isPreview
          />
        </div>
      </div>

      {/* Existing Offer Popup Cards List */}
      <div className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-obsidian">
          Saved Offer Popups ({popups.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popups.map((p) => (
            <div
              key={p._id}
              className="bg-white border border-stoneWarm shadow-card overflow-hidden flex flex-col"
            >
              <div className="relative h-40 bg-obsidian">
                {p.imageUrl ? (
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-black to-[#f53f85]" />
                )}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      p.isActive ? 'bg-emerald-500 text-white' : 'bg-black/70 text-white/80'
                    }`}
                  >
                    {p.isActive ? 'Live' : 'Paused'}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/90 text-black inline-flex items-center gap-1">
                    {p.targetAudience === 'mobile_app' ? (
                      <>
                        <Smartphone className="w-3 h-3" /> App Only
                      </>
                    ) : p.targetAudience === 'web' ? (
                      <>
                        <Globe className="w-3 h-3" /> Web Only
                      </>
                    ) : (
                      'App + Web'
                    )}
                  </span>
                </div>
                {p.couponCode && (
                  <span className="absolute bottom-2.5 left-2.5 bg-[#f53f85] text-white text-[11px] font-bold px-2.5 py-0.5">
                    CODE: {p.couponCode}
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase font-bold text-[#f53f85]">
                    {p.discountText || p.badge} • Priority {p.priority}
                  </p>
                  <h3 className="font-heading text-lg font-bold text-obsidian mt-0.5 line-clamp-2">
                    {p.title}
                  </h3>
                  {p.subtitle && (
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{p.subtitle}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stoneWarm">
                  <button
                    type="button"
                    onClick={() => toggleActive(p)}
                    className={`text-xs font-semibold px-3 py-1.5 ${
                      p.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {p.isActive ? 'Live (Click to Pause)' : 'Paused (Click to Show)'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewPopup(p)}
                      title="Preview Popup"
                      className="p-1.5 text-neutral-600 hover:text-black"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(p)}
                      title="Edit Popup"
                      className="p-1.5 text-neutral-600 hover:text-[#f53f85]"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      title="Delete Popup"
                      className="p-1.5 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {previewPopup && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <OfferPopupCard
            popup={previewPopup}
            onClose={() => setPreviewPopup(null)}
            onCtaClick={() => setPreviewPopup(null)}
          />
        </div>
      )}
    </div>
  );
}
