import mongoose from 'mongoose';

const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    shortDescription: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true },
    materialAndCare: {
      type: String,
      default: '100% Ethically Sourced Natural Fibres. Dry clean recommended. Steam gently on low heat.',
    },
    shippingInfo: {
      type: String,
      default: 'Complimentary express shipping on orders above ₹4,999. 30-day seamless returns & exchanges.',
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 95 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, lowercase: true, index: true },
    collectionTag: { type: String, default: 'Signature', trim: true },
    sizes: {
      type: [String],
      default: ['XS', 'S', 'M', 'L', 'XL'],
    },
    colors: {
      type: [colorSchema],
      default: [],
    },
    images: {
      type: [imageSchema],
      validate: [(val) => val.length > 0, 'At least one product image is required'],
    },
    stock: { type: Number, required: true, min: 0, default: 25 },
    soldCount: { type: Number, default: 0 },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    tags: [{ type: String, lowercase: true, trim: true }],
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.compareAtPrice && this.compareAtPrice > this.price) {
    this.discountPercent = Math.round(
      ((this.compareAtPrice - this.price) / this.compareAtPrice) * 100
    );
  } else {
    this.discountPercent = 0;
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', tags: 'text', collectionTag: 'text' });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
