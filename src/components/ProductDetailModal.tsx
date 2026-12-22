import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Heart, ShieldCheck, ShoppingCart, Star, X, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, formatShortDate, getDiscountedPrice } from '../utils/format';
import { ProductImage } from './ProductImage';
import { useOverlay } from './Detail';

export function ProductDetailModal() {
  const {
    state,
    currentUser,
    selectedProductId,
    setSelectedProductId,
    addToCart,
    toggleSavedProduct,
    savedProductIds,
    addReview,
  } = useStore();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const product = state.products.find((p) => p.id === selectedProductId);
  useOverlay(Boolean(product), () => setSelectedProductId(null));
  if (!product) return null;

  const category = state.categories.find((c) => c.slug === product.categorySlug);
  const reviews = state.reviews.filter((r) => r.productId === product.id);
  const finalPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
  const isSaved = savedProductIds.includes(product.id);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    const res = addReview(product.id, rating, comment);
    if (!res.ok) {
      setReviewError(res.error || 'Could not submit review.');
      return;
    }
    setComment('');
    setRating(5);
  };

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && setSelectedProductId(null)}
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 ">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-line bg-surface p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setSelectedProductId(null)}
            aria-label="Close product details"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <div className="overflow-hidden rounded-lg border border-line bg-bg aspect-[4/3]">
                <ProductImage
                  src={product.imageUrl}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-4 rounded-lg border border-accent/25 bg-accent/[0.06] p-4 text-xs text-ink">
                <div className="flex items-center gap-2 font-semibold text-accent">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Before you buy
                </div>
                <p className="mt-1.5 leading-relaxed text-muted">
                  {category?.policyNote || 'Jack Gaming Store never collects PUBG passwords, OTPs, or recovery codes.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="text-accent font-medium">{category?.name}</span>
                <span aria-hidden="true">·</span>
                <span>{product.deliveryType}</span>
              </div>

              <h2 className="mt-2 font-display text-2xl font-bold text-ink leading-tight">
                {product.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink">
                <span>
                  Seller: <strong className="text-ink">{product.sellerStoreName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-warn text-warn" />
                  {reviews.length
                    ? `${(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} (${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'})`
                    : 'No reviews yet'}
                </span>
                <span aria-hidden="true">·</span>
                <span className={product.stock > 0 ? 'text-ok' : 'text-bad'}>
                  {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-line py-4">
                <span className={`font-mono font-bold text-ink tabular-nums ${product.priceRangeLabel ? 'text-xl' : 'text-2xl'}`}>
                  {product.priceRangeLabel ?? formatPkr(finalPrice)}
                </span>
                {product.priceRangeLabel && (
                  <span className="text-xs text-muted">
                    Starting deposit / base plan: {formatPkr(finalPrice)}
                  </span>
                )}
                {!product.priceRangeLabel && product.discountPercent > 0 && (
                  <>
                    <span className="font-mono text-sm text-muted line-through tabular-nums">
                      {formatPkr(product.pricePkr)}
                    </span>
                    <span className="font-mono text-sm font-semibold text-accent tabular-nums">
                      Save {product.discountPercent}%
                    </span>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink">{product.description}</p>

              {product.id === 'prod-15' && (
                <div className="mt-4 divide-y divide-line rounded-lg border border-line bg-bg px-4 py-1 text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Tier 1 · Conqueror Showcase</span>
                    <span className="font-mono text-ink tabular-nums">PKR 1.5 Lakh – 4.5 Lakh</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Tier 2 · Elite Collector</span>
                    <span className="font-mono text-ink tabular-nums">PKR 4.5 Lakh – 1.5 Million</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Tier 3 · Flagship Mythic Vault</span>
                    <span className="font-mono text-warn tabular-nums">PKR 1.5 Million – 5 Million</span>
                  </div>
                </div>
              )}

              {product.id === 'prod-14' && (
                <div className="mt-4 divide-y divide-line rounded-lg border border-line bg-bg px-4 py-1 text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Starter Plan</span>
                    <span className="font-mono text-ink tabular-nums">PKR 10,000 – 20,000</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Standard Plan</span>
                    <span className="font-mono text-ink tabular-nums">PKR 20,000 – 35,000</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink">Max Budget Plan</span>
                    <span className="font-mono text-accent tabular-nums">PKR 35,000 – 45,000</span>
                  </div>
                </div>
              )}

              {product.requiresPlayerUid && (
                <p className="mt-3 text-xs text-accent">
                  Requires numeric PUBG Player UID at checkout (no login or password needed).
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={product.stock < 1}
                  onClick={() => {
                    addToCart(product.id, 1, true);
                    setSelectedProductId(null);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-5 py-2.5 text-sm font-semibold transition disabled:opacity-40 cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  Buy Now
                </button>
                <button
                  type="button"
                  disabled={product.stock < 1}
                  onClick={() => addToCart(product.id, 1, false)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-surface-2 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent/50 disabled:opacity-40 cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleSavedProduct(product.id)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:text-ink cursor-pointer"
                  aria-label="Save product"
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-accent text-accent' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h3 className="font-display text-lg font-semibold text-ink">Customer Reviews</h3>

            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-sm text-muted">No reviews yet for this product.</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="rounded-lg border border-line bg-bg p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">{rev.authorName}</span>
                        <span className="text-muted">{formatShortDate(rev.createdAt)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-warn">
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3 w-3 fill-warn text-warn" />
                          ))}
                        </span>
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-ok">
                            <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="rounded-lg border border-line bg-bg p-4">
                <h4 className="text-sm font-semibold text-ink">Write a Review</h4>
                {!currentUser ? (
                  <p className="mt-2 text-xs text-muted">Sign in to leave a verified product review.</p>
                ) : (
                  <>
                    <div className="mt-3 flex items-center gap-2">
                      <label className="text-xs text-muted">Rating:</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink"
                      >
                        <option value={5}>5 Stars</option>
                        <option value={4}>4 Stars</option>
                        <option value={3}>3 Stars</option>
                        <option value={2}>2 Stars</option>
                        <option value={1}>1 Star</option>
                      </select>
                    </div>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      placeholder="Share your redemption speed or hardware experience..."
                      className="mt-3 w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    {reviewError && <p className="mt-2 text-xs text-bad">{reviewError}</p>}
                    <button
                      type="submit"
                      className="mt-3 rounded-lg bg-accent text-on-accent px-4 py-2 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
                    >
                      Post Review
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
