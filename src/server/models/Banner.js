import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: '', trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    ctaText: { type: String, default: 'Shop Now', trim: true },
    ctaLink: { type: String, default: '/shop', trim: true },
    secondaryCtaText: { type: String, default: '', trim: true },
    secondaryCtaLink: { type: String, default: '', trim: true },
    imageUrl: { type: String, required: true },
    placement: {
      type: String,
      enum: ['hero', 'seasonal', 'promo'],
      default: 'hero',
      index: true,
    },
    badge: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
