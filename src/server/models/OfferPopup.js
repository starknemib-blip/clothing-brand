import mongoose from 'mongoose';

const offerPopupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    badge: { type: String, trim: true, default: 'EXCLUSIVE OFFER' },
    discountText: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    couponCode: { type: String, trim: true, uppercase: true, default: '' },
    ctaText: { type: String, trim: true, default: 'Shop Offer Now' },
    ctaLink: { type: String, trim: true, default: '/shop' },
    targetAudience: {
      type: String,
      enum: ['all', 'mobile_app', 'web'],
      default: 'all',
    },
    displayFrequency: {
      type: String,
      enum: ['once_per_session', 'once_per_day', 'every_visit'],
      default: 'once_per_session',
    },
    delaySeconds: { type: Number, default: 2, min: 0, max: 30 },
    priority: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

offerPopupSchema.index({ isActive: 1, priority: -1, updatedAt: -1 });

export default mongoose.models.OfferPopup || mongoose.model('OfferPopup', offerPopupSchema);
