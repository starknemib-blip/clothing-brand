'use client';

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from '@/lib/router';
import {
  Star,
  Heart,
  ShoppingCart,
  Ruler,
  Truck,
  Mail,
  Minus,
  Plus,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatINR } from '../api/client';
import { DEMO_PRODUCTS } from '../data/demoFallback';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';
import LuxuryLoader from '../components/common/LuxuryLoader';
import ProductCard from '../components/common/ProductCard';
import SizeGuideModal from '../components/common/SizeGuideModal';
import FacilitiesStrip from '../components/home/FacilitiesStrip';
import InstagramGallery from '../components/home/InstagramGallery';

const DETAIL_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'additional', label: 'Additional Information' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'why', label: 'Why Buy From Us' },
  { id: 'reviews', label: 'Reviews' },
];

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, isInWishlist, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomPos, setZoomPos] = useState({ active: false, x: 50, y: 50 });
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [activeTab, setActiveTab] = useState('description');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [shippingModalOpen, setShippingModalOpen] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.related || []);
        setActiveImage(0);
        setSelectedSize(data.product.sizes?.[0] || 'M');
        setSelectedColor(data.product.colors?.[0]?.name || 'Default');
        setQuantity(1);
      })
      .catch(() => {
        const fallback = DEMO_PRODUCTS.find((p) => p.slug === slug || p._id === slug) || null;
        setProduct(fallback);
        if (fallback) {
          setSelectedSize(fallback.sizes?.[0] || 'M');
          setSelectedColor(fallback.colors?.[0]?.name || 'Default');
          setRelated(DEMO_PRODUCTS.filter((p) => p._id !== fallback._id).slice(0, 4));
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ active: true, x, y });
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, { size: selectedSize, color: selectedColor, quantity });
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!agreedTerms) {
      toast.error('Please agree to the terms and conditions first.');
      return;
    }
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to write a review');
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      toast.success(data.message);
      setReviews((prev) => [data.review, ...prev.filter((r) => r._id !== data.review._id)]);
      setProduct((prev) =>
        prev ? { ...prev, rating: data.rating, numReviews: data.numReviews } : prev
      );
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LuxuryLoader label="Loading product..." />;

  if (!product) {
    return (
      <>
        <PageTitle title="Product Not Found" breadcrumb="Products Details" />
        <div className="container-xton py-20 text-center">
          <h2 className="font-heading text-3xl font-bold text-black">Product Not Found</h2>
          <p className="text-sm text-[#777777] mt-2">This item is no longer available.</p>
          <Link to="/shop" className="default-btn mt-6">
            Back to Shop
          </Link>
        </div>
      </>
    );
  }

  const images = product.images || [];
  const mainImg = images[activeImage]?.url || images[0]?.url;
  const wishlisted = isInWishlist(product._id);

  return (
    <>
      <SEO title={product.name} description={product.shortDescription || product.description} />

      {/* Exact Xton Page Title Breadcrumb */}
      <PageTitle title={product.name} breadcrumb="Products Details" />

      {/* Exact Xton products-type-1 Product Details Area */}
      <section className="pt-16 pb-12 bg-white">
        <div className="container-xton">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left col-lg-5: Main Image Slider + Horizontal Thumbnail Strip */}
            <div className="lg:col-span-5">
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomPos({ active: false, x: 50, y: 50 })}
                className="relative aspect-[3/4] bg-[#f8f8f8] overflow-hidden cursor-zoom-in group"
              >
                <img
                  src={mainImg}
                  alt={product.name}
                  style={
                    zoomPos.active
                      ? {
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          transform: 'scale(1.65)',
                        }
                      : undefined
                  }
                  className="w-full h-full object-cover transition-transform duration-150"
                />

                {product.discountPercent > 0 && (
                  <span className="absolute top-4 left-4 bg-[#f53f85] text-white text-xs font-bold uppercase px-3 py-1">
                    -{product.discountPercent}%
                  </span>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setActiveImage((prev) => (prev - 1 + images.length) % images.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() => setActiveImage((prev) => (prev + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-black hover:bg-[#f53f85] hover:text-white flex items-center justify-center shadow transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Xton .slick-dots horizontal thumbnail row */}
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5 mt-3">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`aspect-[3/4] overflow-hidden border-2 transition-all ${
                        activeImage === i
                          ? 'border-[#f53f85] opacity-60'
                          : 'border-transparent hover:opacity-75'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt || product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right col-lg-7: Exact Xton .products-details-desc */}
            <div className="lg:col-span-7">
              <h3 className="font-heading text-[24px] sm:text-[28px] font-bold text-black mb-3">
                {product.name}
              </h3>

              {/* Price */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[18px] font-bold text-[#f53f85]">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice > product.price && (
                  <span className="text-[16px] text-[#828893] line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
              </div>

              {/* Review stars + count */}
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex items-center gap-0.5 text-[#ffba0a]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating || 5)
                          ? 'fill-[#ffba0a] text-[#ffba0a]'
                          : 'text-[#dddddd]'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('reviews');
                    document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-sm font-semibold text-black border-b border-black hover:text-[#f53f85] hover:border-[#f53f85] leading-tight"
                >
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </button>
              </div>

              {/* Xton .products-info spec list */}
              <ul className="space-y-2 text-[15.5px] mb-5">
                <li>
                  <span className="text-[#777777]">Vendor: </span>
                  <strong className="text-black">MAHYAM</strong>
                </li>
                <li>
                  <span className="text-[#777777]">Availability: </span>
                  <strong className={product.stock > 0 ? 'text-black' : 'text-red-600'}>
                    {product.stock > 0 ? `In stock (${product.stock} items)` : 'Out of stock'}
                  </strong>
                </li>
                <li>
                  <span className="text-[#777777]">Products Type: </span>
                  <Link
                    to={`/shop?category=${product.categorySlug || ''}`}
                    className="font-bold text-black hover:text-[#f53f85]"
                  >
                    {product.category?.name || product.collectionTag || 'Clothing'}
                  </Link>
                </li>
                <li>
                  <span className="text-[#777777]">SKU: </span>
                  <strong className="text-black">{product.sku}</strong>
                </li>
              </ul>

              {/* Xton .products-color-switch */}
              {product.colors?.length > 0 && (
                <div className="mb-5">
                  <span className="block text-[16px] font-semibold text-black mb-2">
                    Color: <span className="text-[#777777] font-normal">{selectedColor}</span>
                  </span>
                  <ul className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <li key={c.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          title={c.name}
                          className={`w-8 h-8 p-[3px] border transition-all ${
                            selectedColor === c.name
                              ? 'border-[#f53f85]'
                              : 'border-[#dddddd] hover:border-black'
                          }`}
                        >
                          <span
                            className="block w-full h-full"
                            style={{ backgroundColor: c.hex }}
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Xton .products-size-wrapper */}
              <div className="mb-5">
                <span className="block text-[16px] font-semibold text-black mb-2">Size:</span>
                <ul className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                    const available = product.sizes?.includes(sz);
                    return (
                      <li key={sz}>
                        <button
                          type="button"
                          disabled={!available}
                          onClick={() => setSelectedSize(sz)}
                          className={`min-w-[44px] h-10 px-3 text-sm font-bold border transition-colors ${
                            selectedSize === sz
                              ? 'border-[#f53f85] text-[#f53f85] bg-[#f53f85]/5'
                              : available
                              ? 'border-[#eeeeee] text-[#777777] hover:border-black hover:text-black'
                              : 'border-[#f0f0f0] text-[#cccccc] line-through cursor-not-allowed bg-[#fafafa]'
                          }`}
                        >
                          {sz}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Xton .products-info-btn */}
              <div className="flex flex-wrap items-center gap-6 mb-6 text-[14.5px] font-semibold">
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-black hover:text-[#f53f85] transition-colors"
                >
                  <Ruler className="w-4 h-4 text-[#f53f85]" /> Size guide
                </button>
                <button
                  type="button"
                  onClick={() => setShippingModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-black hover:text-[#f53f85] transition-colors"
                >
                  <Truck className="w-4 h-4 text-[#f53f85]" /> Shipping
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-black hover:text-[#f53f85] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#f53f85]" /> Ask about this product
                </Link>
              </div>

              {/* Xton .products-add-to-cart */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="flex items-center bg-[#f8f8f8] border border-[#eeeeee] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-11 h-full flex items-center justify-center text-black hover:text-[#f53f85]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-11 text-center text-[15px] font-bold text-black">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    className="w-11 h-full flex items-center justify-center text-black hover:text-[#f53f85]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={handleAddToCart}
                  className="default-btn h-12 px-9"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
                </button>
              </div>

              {/* Xton .wishlist-compare-btn */}
              <div className="flex flex-wrap gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  className={`optional-btn py-2.5 px-5 text-xs ${
                    wishlisted ? 'bg-[#f53f85] text-white border-[#f53f85]' : ''
                  }`}
                >
                  <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                  {wishlisted ? 'In Wishlist' : 'Add to Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    toast.success('Product link copied');
                  }}
                  className="optional-btn py-2.5 px-5 text-xs"
                >
                  <Share2 className="w-4 h-4" /> Share Product
                </button>
              </div>

              {/* Xton .buy-checkbox-btn */}
              <div className="pt-4 border-t border-[#eeeeee] space-y-4 max-w-md">
                <label className="flex items-center gap-2.5 text-sm text-[#555555] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="w-4 h-4 accent-[#f53f85]"
                  />
                  <span>I agree with the terms and conditions</span>
                </label>

                <button
                  type="button"
                  disabled={product.stock === 0 || !agreedTerms}
                  onClick={handleBuyNow}
                  className="default-btn w-full py-3.5"
                >
                  Buy It Now!
                </button>
              </div>
            </div>
          </div>

          {/* Exact Xton .products-details-tab (Dashed border tabs with circular dot indicators) */}
          <div id="product-tabs" className="mt-14">
            <ul className="flex flex-wrap gap-1.5 -mb-[1px]">
              {DETAIL_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center gap-2.5 px-6 py-3.5 text-[15px] font-semibold border border-dashed transition-colors ${
                        active
                          ? 'border-[#f53f85] bg-white text-[#f53f85] z-10'
                          : 'border-[#eeeeee] bg-[#fafafa] text-black hover:border-[#f53f85] hover:text-[#f53f85]'
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded-full border flex items-center justify-center ${
                          active ? 'border-[#f53f85]' : 'border-[#cccccc]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? 'bg-[#f53f85]' : 'bg-transparent'
                          }`}
                        />
                      </span>
                      {tab.label}
                      {tab.id === 'reviews' ? ` (${reviews.length})` : ''}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="border border-dashed border-[#eeeeee] p-6 sm:p-8 bg-white">
              {activeTab === 'description' && (
                <div className="space-y-4 text-[15px] text-[#777777] leading-relaxed">
                  <p>{product.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2 text-[#555555]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f53f85]" />
                        {product.materialAndCare}
                      </li>
                      <li className="flex items-center gap-2 text-[#555555]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f53f85]" />
                        Collection: {product.collectionTag || 'MAHYAM Signature'}
                      </li>
                    </ul>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2 text-[#555555]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f53f85]" />
                        Available Sizes: {(product.sizes || []).join(', ')}
                      </li>
                      <li className="flex items-center gap-2 text-[#555555]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f53f85]" />
                        SKU: {product.sku}
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'additional' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-[#eeeeee]">
                    <tbody className="divide-y divide-[#eeeeee]">
                      <tr>
                        <td className="p-3.5 font-semibold text-black bg-[#fafafa] w-48">Colors</td>
                        <td className="p-3.5 text-[#777777]">
                          {(product.colors || []).map((c) => c.name).join(', ') || 'Standard'}
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-semibold text-black bg-[#fafafa]">Sizes</td>
                        <td className="p-3.5 text-[#777777]">{(product.sizes || []).join(', ')}</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-semibold text-black bg-[#fafafa]">
                          Material &amp; Care
                        </td>
                        <td className="p-3.5 text-[#777777]">{product.materialAndCare}</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-semibold text-black bg-[#fafafa]">Brand</td>
                        <td className="p-3.5 text-[#777777]">MAHYAM Clothing Brand</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3 text-[15px] text-[#777777]">
                  <p className="font-semibold text-black">Shipping &amp; Delivery</p>
                  <p>{product.shippingInfo}</p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Complimentary express shipping across India on orders above ₹4,999.</li>
                    <li>Standard delivery within 2–5 business days with real-time order tracking.</li>
                    <li>30-day hassle-free returns and 7-day instant size exchange policy.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'why' && (
                <div className="space-y-3 text-[15px] text-[#777777]">
                  <p className="font-semibold text-black">Here are 4 great reasons to shop with MAHYAM:</p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Ethically sourced natural fabrics with inspected stitching &amp; finish.</li>
                    <li>Transparent pricing with seasonal promo codes and verified Razorpay checkout.</li>
                    <li>Dedicated customer care available Monday–Saturday for styling &amp; sizing.</li>
                    <li>Easy online order tracking from dispatch to doorstep delivery.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-7 space-y-5">
                    <h4 className="font-heading text-xl font-bold text-black">
                      Customer Reviews ({reviews.length})
                    </h4>
                    {reviews.length === 0 ? (
                      <p className="text-sm text-[#777777]">
                        No reviews yet. Be the first to review {product.name}!
                      </p>
                    ) : (
                      reviews.map((r) => (
                        <div key={r._id} className="pb-5 border-b border-dashed border-[#eeeeee]">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex text-[#ffba0a]">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < r.rating ? 'fill-[#ffba0a]' : 'text-[#dddddd]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-[#999999]">
                              {new Date(r.createdAt).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                          {r.title && (
                            <h5 className="font-heading text-base font-bold text-black">
                              {r.title}
                            </h5>
                          )}
                          <p className="text-sm text-[#777777] mt-1">{r.comment}</p>
                          <p className="text-xs text-black font-semibold mt-2 flex items-center gap-2">
                            {r.userName}
                            {r.isVerifiedPurchase && (
                              <span className="inline-flex items-center gap-1 text-[#f53f85]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Purchase
                              </span>
                            )}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleReviewSubmit}
                    className="lg:col-span-5 bg-[#f8f8f8] p-6 border border-[#eeeeee] space-y-4 self-start"
                  >
                    <h4 className="font-heading text-xl font-bold text-black">Write a Review</h4>
                    <div>
                      <span className="block text-xs font-semibold text-black mb-1.5">Rating</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewForm.rating
                                  ? 'fill-[#ffba0a] text-[#ffba0a]'
                                  : 'text-[#cccccc]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="Review Title"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                      className="input-xton bg-white"
                    />
                    <textarea
                      rows={4}
                      required
                      placeholder="Write your comments..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      className="input-xton bg-white"
                    />
                    <button type="submit" disabled={submittingReview} className="default-btn w-full">
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20">
              <div className="xton-section-title">
                <span className="xton-sub-title">Our Shop</span>
                <h2 className="xton-heading">Related Products</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
                {related.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Xton products-type-1 Bottom Sections */}
      <FacilitiesStrip />
      <InstagramGallery />

      {/* Modals */}
      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {shippingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setShippingModalOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="relative bg-white w-full max-w-lg p-7 shadow-luxury z-10">
            <button
              type="button"
              onClick={() => setShippingModalOpen(false)}
              className="absolute top-3 right-3 p-1 hover:text-[#f53f85]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-heading text-2xl font-bold text-black mb-4">
              Shipping &amp; Returns
            </h3>
            <ul className="space-y-2.5 text-sm text-[#777777] list-disc pl-5">
              <li>Free express shipping across India on orders over ₹4,999.</li>
              <li>Orders under ₹4,999 carry a flat ₹199 express courier fee.</li>
              <li>Standard delivery takes 2–5 business days with live tracking.</li>
              <li>Complimentary 7-day size exchange and 30-day return window.</li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
