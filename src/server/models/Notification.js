import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    isBroadcast: { type: Boolean, default: false, index: true },
    type: {
      type: String,
      enum: ['onboarding', 'order', 'offer', 'system'],
      default: 'system',
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, required: true, trim: true, maxlength: 500 },
    route: { type: String, default: '/shop', trim: true },
    orderNumber: { type: String, default: '', trim: true },
    couponCode: { type: String, default: '', uppercase: true, trim: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
