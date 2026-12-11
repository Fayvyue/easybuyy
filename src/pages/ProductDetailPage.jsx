import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Check,
  Heart,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react'
import { ProductCard } from '../components/product/ProductCard'
import { EmptyState } from '../components/ui/EmptyState'
import { RatingStars } from '../components/ui/RatingStars'
import { CATEGORY_MAP } from '../data/categories'
import { PRODUCTS, getProductBySlug } from '../data/products'
import { FREE_DELIVERY_THRESHOLD } from '../data/promos'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { useWishlist } from '../hooks/useWishlist'
import {
  calculateDiscountPercent,
  formatDate,
  formatNaira,
} from '../utils/formatters'
import styles from './ProductDetailPage.module.css'

export function ProductDetailPage() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)

  if (!product) {
    return (
      <div className={`container ${styles.page}`}>
        <EmptyState
          title="Product not found"
          description="The item you are looking for may have moved or is no longer available."
          actionLabel="Browse all products"
          actionTo="/shop"
        />
      </div>
    )
  }

  return <ProductDetailContent key={product.id} product={product} />
}

function ProductDetailContent({ product }) {
  const navigate = useNavigate()

  const { addItem } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { user, customReviews, addProductReview } = useAuth()
  const { showToast } = useToast()

  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '')
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || '')
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || '')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')

  const allReviews = useMemo(() => {
    const userSubmitted = customReviews[product.id] || []
    return [...userSubmitted, ...(product.reviews || [])]
  }, [product, customReviews])

  const relatedProducts = useMemo(() => {
    const sameCategory = PRODUCTS.filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    const fallback = PRODUCTS.filter(
      (item) => item.category !== product.category && item.id !== product.id,
    )
    return [...sameCategory, ...fallback].slice(0, 4)
  }, [product])

  const category = CATEGORY_MAP[product.category]
  const discount = calculateDiscountPercent(product.originalPrice, product.price)
  const wishlisted = isWishlisted(product.id)
  const totalReviewCount = product.reviewCount + (customReviews[product.id]?.length || 0)

  function handleAddToCart() {
    addItem(product, { quantity, selectedColor, selectedSize })
    showToast(`Added ${quantity}× ${product.shortName} to cart`, 'success')
  }

  function handleBuyNow() {
    addItem(product, { quantity, selectedColor, selectedSize })
    navigate('/checkout')
  }

  function handleToggleWishlist() {
    const added = toggleWishlist(product.id)
    showToast(
      added ? `Saved ${product.shortName} to wishlist` : `Removed from wishlist`,
      'info',
    )
  }

  function handleReviewSubmit(event) {
    event.preventDefault()
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      showToast('Please enter your name and review comment.', 'error')
      return
    }
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      title: reviewTitle.trim() || 'Verified EasyBuyy Purchase',
      comment: reviewComment.trim(),
    })
    setReviewTitle('')
    setReviewComment('')
    showToast('Thank you! Your review has been published.', 'success')
  }

  return (
    <div className={`container ${styles.page}`}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/shop?category=${category.id}`}>{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className={styles.crumbCurrent}>{product.shortName}</span>
      </nav>

      {/* Main Product Card */}
      <section className={styles.mainCard}>
        {/* Left: Gallery */}
        <div className={styles.gallery}>
          <div className={styles.stage}>
            <img
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              className={styles.stageImg}
            />
            <span className={styles.counterBadge}>
              {activeImageIdx + 1} of {product.images.length}
            </span>
          </div>

          {product.images.length > 1 && (
            <div className={styles.thumbRow}>
              {product.images.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View product image ${idx + 1}`}
                  className={`${styles.thumbBtn} ${
                    idx === activeImageIdx ? styles.thumbActive : ''
                  }`}
                >
                  <img src={imgSrc} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buy Box */}
        <div className={styles.buyBox}>
          <Link
            to={`/shop?brands=${encodeURIComponent(product.brand)}`}
            className={styles.brandLink}
          >
            {product.brand}
          </Link>

          <h1 className={styles.productTitle}>{product.name}</h1>

          <button
            type="button"
            className={styles.ratingTrigger}
            onClick={() => setActiveTab('reviews')}
          >
            <RatingStars
              rating={product.rating}
              reviewCount={totalReviewCount}
              showFullStars
              size={15}
            />
          </button>

          <div className={styles.priceBlock}>
            <span className={styles.price}>{formatNaira(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className={styles.oldPrice}>
                  {formatNaira(product.originalPrice)}
                </span>
                <span className={styles.discountPill}>-{discount}%</span>
              </>
            )}
          </div>

          {/* Colour Selector */}
          {product.colors && product.colors.length > 0 && (
            <div className={styles.optionBlock}>
              <span className={styles.optionLabel}>
                Colour: <strong>{selectedColor}</strong>
              </span>
              <div className={styles.swatchRow}>
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={`Select colour ${color.name}`}
                    aria-pressed={selectedColor === color.name}
                    onClick={() => {
                      setSelectedColor(color.name)
                      if (idx < product.images.length) {
                        setActiveImageIdx(idx)
                      }
                    }}
                    className={`${styles.swatch} ${
                      selectedColor === color.name ? styles.swatchActive : ''
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size / Option Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className={styles.optionBlock}>
              <span className={styles.optionLabel}>
                Option / Size: <strong>{selectedSize}</strong>
              </span>
              <div className={styles.sizeRow}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`${styles.sizePill} ${
                      selectedSize === size ? styles.sizeActive : ''
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Stock */}
          <div className={styles.optionBlock}>
            <span className={styles.optionLabel}>Quantity</span>
            <div className={styles.qtyRow}>
              <div className={styles.stepper}>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stockCount || 20, q + 1))
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>
              <span className={styles.stockStatus}>
                <PackageCheck size={15} />
                {product.inStock
                  ? `In stock (${product.stockCount} available)`
                  : 'Currently out of stock'}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className={styles.ctaRow}>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={styles.addBtn}
            >
              <ShoppingCart size={17} />
              Add to cart
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!product.inStock}
              className={styles.buyBtn}
            >
              <Zap size={17} />
              Buy now
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={wishlisted}
              className={`${styles.wishBtn} ${wishlisted ? styles.wishActive : ''}`}
            >
              <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Delivery & Returns Box */}
          <div className={styles.policyBox}>
            <div className={styles.policyRow}>
              <Truck size={16} className={styles.policyIcon} />
              <span>
                <strong>Delivery:</strong> Estimated 2–4 business days. Free delivery on
                orders above {formatNaira(FREE_DELIVERY_THRESHOLD)}.
              </span>
            </div>
            <div className={styles.policyRow}>
              <RotateCcw size={16} className={styles.policyIcon} />
              <span>
                <strong>Returns:</strong> Free, easy returns within 14 days of delivery.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs: Description / Specifications / Reviews */}
      <section className={styles.tabsCard}>
        <div className={styles.tabBar} role="tablist">
          {[
            { id: 'description', label: 'Description' },
            { id: 'specs', label: 'Specifications' },
            { id: 'reviews', label: `Reviews (${allReviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.tabBtn} ${
                activeTab === tab.id ? styles.tabActive : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.tabBody}>
          {activeTab === 'description' && (
            <div className={styles.descriptionWrap}>
              <p className={styles.descText}>{product.description}</p>
              {product.whatsInBox && product.whatsInBox.length > 0 && (
                <div className={styles.boxListWrap}>
                  <h3>What&apos;s in the box</h3>
                  <ul className={styles.boxList}>
                    {product.whatsInBox.map((item) => (
                      <li key={item}>
                        <Check size={15} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'specs' && (
            <dl className={styles.specsTable}>
              {Object.entries(product.specs || {}).map(([key, val]) => (
                <div key={key} className={styles.specRow}>
                  <dt>{key.replace(/([A-Z])/g, ' $1').trim()}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === 'reviews' && (
            <div className={styles.reviewsLayout}>
              <div className={styles.reviewsList}>
                {allReviews.length === 0 ? (
                  <p className={styles.noReviews}>
                    No written reviews yet. Be the first to share your experience!
                  </p>
                ) : (
                  allReviews.map((review) => (
                    <article key={review.id} className={styles.reviewCard}>
                      <div className={styles.reviewHead}>
                        <div>
                          <strong>{review.author}</strong>
                          {review.verified && (
                            <span className={styles.verifiedTag}>Verified buyer</span>
                          )}
                        </div>
                        <span className={styles.reviewDate}>
                          {formatDate(review.date)}
                        </span>
                      </div>
                      <div className={styles.reviewStars}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={13}
                            fill={n <= review.rating ? '#f6b72b' : 'none'}
                            color={n <= review.rating ? '#f6b72b' : '#cbd3cc'}
                          />
                        ))}
                      </div>
                      {review.title && <h4 className={styles.reviewTitle}>{review.title}</h4>}
                      <p className={styles.reviewText}>{review.comment}</p>
                    </article>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className={styles.reviewForm}>
                <h3>Write a review</h3>
                <div className={styles.field}>
                  <label htmlFor="rev-name">Your name</label>
                  <input
                    id="rev-name"
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="e.g. Ada Okafor"
                  />
                </div>
                <div className={styles.field}>
                  <span>Rating</span>
                  <div className={styles.starPicker}>
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setReviewRating(val)}
                        aria-label={`Rate ${val} stars`}
                      >
                        <Star
                          size={19}
                          fill={val <= reviewRating ? '#f6b72b' : 'none'}
                          color={val <= reviewRating ? '#f6b72b' : '#9aa89f'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="rev-title">Headline</label>
                  <input
                    id="rev-title"
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Summary of your experience"
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="rev-comment">Review</label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="What stood out about this product?"
                  />
                </div>
                <button type="submit" className={styles.submitReviewBtn}>
                  Submit review
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* You May Also Like */}
      <section className={styles.relatedSection}>
        <h2 className={styles.relatedHeading}>You may also like</h2>
        <div className={styles.relatedGrid}>
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} variant="catalog" />
          ))}
        </div>
      </section>
    </div>
  )
}
