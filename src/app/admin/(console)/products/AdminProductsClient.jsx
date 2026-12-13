'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Camera, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '@/api/client';
import { capturePhotoWithCamera, isNativeApp } from '@/lib/capacitor';

const EMPTY_FORM = {
  name: '',
  sku: '',
  shortDescription: '',
  description: '',
  materialAndCare: '100% Natural Fibres. Dry clean recommended.',
  price: '',
  compareAtPrice: '',
  category: '',
  collectionTag: 'Signature',
  sizesText: 'XS, S, M, L, XL',
  colorsText: 'Ivory:#F8F6F1, Obsidian:#171717, Champagne:#C5A46D',
  stock: 20,
  isNewArrival: true,
  isBestSeller: false,
  isTrending: false,
  isFeatured: false,
  images: [],
  imageUrlInput: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const [pRes, cRes] = await Promise.all([
      api.get('/products?limit=60&includeInactive=true'),
      api.get('/categories'),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      materialAndCare: p.materialAndCare || '',
      price: p.price,
      compareAtPrice: p.compareAtPrice || '',
      category: p.category?._id || p.category || '',
      collectionTag: p.collectionTag || '',
      sizesText: (p.sizes || []).join(', '),
      colorsText: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
      stock: p.stock,
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isTrending: Boolean(p.isTrending),
      isFeatured: Boolean(p.isFeatured),
      images: p.images || [],
      imageUrlInput: '',
    });
    setModalOpen(true);
  };

  const handleCameraCapture = async () => {
    setUploading(true);
    try {
      const captured = await capturePhotoWithCamera('prompt');
      if (!captured?.file) return;
      const fd = new FormData();
      fd.append('images', captured.file);
      const { data } = await api.post('/uploads/images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.images || [])] }));
      toast.success(`Captured & uploaded image (${data.storage})`);
    } catch (err) {
      if (!String(err?.message || '').toLowerCase().includes('cancel')) {
        toast.error(err?.message || 'Camera capture failed.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      const { data } = await api.post('/uploads/images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.images || [])] }));
      toast.success(`Uploaded ${data.images.length} image(s) (${data.storage})`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (!form.imageUrlInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: prev.imageUrlInput.trim(), alt: prev.name }],
      imageUrlInput: '',
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.images.length) {
      toast.error('Please add or upload at least one product image');
      return;
    }
    setSaving(true);
    try {
      const sizes = form.sizesText
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      const colors = form.colorsText
        .split(',')
        .map((entry) => {
          const [name, hex] = entry.split(':').map((x) => x?.trim());
          return name ? { name, hex: hex || '#171717' } : null;
        })
        .filter(Boolean);

      const payload = {
        name: form.name,
        sku: form.sku || undefined,
        shortDescription: form.shortDescription,
        description: form.description,
        materialAndCare: form.materialAndCare,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice) || 0,
        category: form.category,
        collectionTag: form.collectionTag,
        sizes,
        colors,
        stock: Number(form.stock) || 0,
        isNewArrival: form.isNewArrival,
        isBestSeller: form.isBestSeller,
        isTrending: form.isTrending,
        isFeatured: form.isFeatured,
        images: form.images,
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow">Catalogue &amp; Inventory</span>
            <h1 className="font-serif text-4xl text-obsidian">Products ({products.length})</h1>
          </div>
          <button type="button" onClick={openCreate} className="btn-luxury">
            <Plus className="w-4 h-4" /> Add New Piece
          </button>
        </div>

        <div className="bg-white border border-stoneWarm shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-ivory border-b border-stoneWarm text-[11px] uppercase tracking-editorial text-neutral-500">
                <th className="py-3.5 px-4">Piece</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Badges</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneWarm">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-ivory/40">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <img
                      src={p.images?.[0]?.url}
                      alt={p.name}
                      className="w-11 h-14 object-cover bg-ivory shrink-0"
                    />
                    <div>
                      <p className="font-medium text-obsidian">{p.name}</p>
                      <p className="text-[11px] text-neutral-400">{p.sku}</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600">{p.category?.name}</td>
                  <td className="py-3.5 px-4 font-semibold text-obsidian">{formatINR(p.price)}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 text-xs ${
                        p.stock <= 8 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[10px] uppercase tracking-wider space-x-1">
                    {p.isNewArrival && <span className="px-2 py-0.5 bg-ivory border">New</span>}
                    {p.isBestSeller && <span className="px-2 py-0.5 bg-champagne/30">Best</span>}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 text-obsidian hover:text-champagne"
                    >
                      <Pencil className="w-4 h-4 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      className="p-2 text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-obsidian/60" />
          <div className="relative bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-luxury z-10">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-stoneWarm">
              <h2 className="font-serif text-3xl text-obsidian">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Product Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="text"
                  placeholder="SKU (auto-generated if blank)"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="input-luxury"
                />
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-luxury"
                >
                  <option value="">Select Category *</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Collection Tag (e.g. Evening Silk)"
                  value={form.collectionTag}
                  onChange={(e) => setForm({ ...form, collectionTag: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Selling Price (INR) *"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Compare-At Price (MRP)"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Inventory Stock *"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="input-luxury"
                />
                <input
                  type="text"
                  placeholder="Sizes (comma separated: XS, S, M, L, XL)"
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                  className="input-luxury"
                />
              </div>

              <input
                type="text"
                placeholder="Colours (Name:#HEX, comma separated)"
                value={form.colorsText}
                onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                className="input-luxury"
              />
              <input
                type="text"
                placeholder="Short Editorial Summary"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className="input-luxury"
              />
              <textarea
                rows={3}
                required
                placeholder="Full Product Description *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-luxury"
              />
              <input
                type="text"
                placeholder="Material & Care Instructions"
                value={form.materialAndCare}
                onChange={(e) => setForm({ ...form, materialAndCare: e.target.value })}
                className="input-luxury"
              />

              {/* Multi-Image Upload / URL */}
              <div className="p-4 bg-ivory border border-stoneWarm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-editorial font-semibold text-obsidian">
                    Product Images ({form.images.length})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {isNativeApp() && (
                      <button
                        type="button"
                        onClick={handleCameraCapture}
                        disabled={uploading}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-champagne text-obsidian text-xs font-semibold hover:bg-obsidian hover:text-ivory disabled:opacity-50"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Camera
                      </button>
                    )}
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-obsidian text-ivory text-xs cursor-pointer hover:bg-champagne hover:text-obsidian">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Uploading...' : 'Upload Images'}
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Or paste image URL..."
                    value={form.imageUrlInput}
                    onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
                    className="input-luxury py-2 text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={addImageUrl}
                    className="px-4 bg-obsidian text-ivory text-xs uppercase tracking-editorial"
                  >
                    Add URL
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-16 h-20 border border-stoneWarm">
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 text-xs text-charcoal pt-1">
                {[
                  ['isNewArrival', 'New Arrival'],
                  ['isBestSeller', 'Best Seller'],
                  ['isTrending', 'Trending'],
                  ['isFeatured', 'Featured'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stoneWarm">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-luxury-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-luxury">
                  {saving ? 'Saving...' : editingId ? 'Update Piece' : 'Create Piece'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
