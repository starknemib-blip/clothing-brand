'use client';

import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import SEO from '../../components/common/SEO';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', slug: '', tagline: '', image: '' });

  const load = () =>
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', form);
      toast.success('Category created');
      setForm({ name: '', slug: '', tagline: '', image: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category removed');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Manage Categories" />
      <div className="space-y-8">
        <div>
          <span className="section-eyebrow">Departments</span>
          <h1 className="font-serif text-4xl text-obsidian">Categories</h1>
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-white border border-stoneWarm p-6 shadow-card grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <input
            type="text"
            required
            placeholder="Category Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Editorial Tagline"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="input-luxury"
          />
          <input
            type="url"
            placeholder="Cover Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-luxury"
          />
          <button type="submit" className="btn-luxury h-[46px]">
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div key={cat._id} className="bg-white border border-stoneWarm overflow-hidden shadow-card">
              {cat.image && (
                <img src={cat.image} alt={cat.name} className="w-full h-44 object-cover bg-ivory" />
              )}
              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl text-obsidian">{cat.name}</h3>
                  <p className="text-xs text-neutral-500">
                    /{cat.slug} • {cat.productCount} products
                  </p>
                  {cat.tagline && <p className="text-xs text-champagne mt-1">{cat.tagline}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(cat._id)}
                  className="text-red-600 hover:text-red-800 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
