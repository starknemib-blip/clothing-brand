'use client';

import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import SEO from '../../components/common/SEO';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);

  const load = () =>
    api
      .get('/admin/reviews')
      .then(({ data }) => setReviews(data.reviews || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const toggleApproval = async (r) => {
    try {
      await api.patch(`/admin/reviews/${r._id}`, { isApproved: !r.isApproved });
      toast.success(r.isApproved ? 'Review hidden' : 'Review approved');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Moderate Reviews" />
      <div className="space-y-6">
        <div>
          <span className="section-eyebrow">Client Feedback</span>
          <h1 className="font-serif text-4xl text-obsidian">Customer Reviews ({reviews.length})</h1>
        </div>

        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="bg-white border border-stoneWarm p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="flex text-champagne">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.rating ? 'fill-champagne' : 'text-stoneWarm'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-obsidian">{r.userName}</span>
                  <span className="text-xs text-neutral-400">on {r.product?.name}</span>
                </div>
                {r.title && <p className="font-serif text-lg text-obsidian">{r.title}</p>}
                <p className="text-sm text-neutral-600">{r.comment}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleApproval(r)}
                  className={`text-xs px-3 py-1.5 ${
                    r.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {r.isApproved ? 'Approved' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r._id)}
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
