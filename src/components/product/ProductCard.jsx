import { Link } from 'react-router-dom'
import { Heart, Plus, ShoppingCart } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { useToast } from '../../hooks/useToast'
import { useWishlist } from '../../hooks/useWishlist'
import { calculateDiscountPercent, formatNaira } from '../../utils/formatters'
import { RatingStars } from '../ui/RatingStars'
import styles from './ProductCard.module.css'

/**
 * Reusable product card supporting three layout modes matching the EasyBuyy storefront:
 * - "recommended": solid Emerald CTA button (HomePage)
 * - "catalog": clean Emerald outlined CTA button (ShopPage)
 * - "flash": compact flash-sale card with stock-claimed progress bar (HomePage Flash Sales)
 */
export function ProductCard({ product, variant = 'recommended' }) {
  const { addItem } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { showToast } = useToast()

  const wishlisted = isWishlisted(product.id)
  const discount = calculateDiscountPercent(product.originalPrice, product.price)
  const isFlash = variant === 'flash'

  const stockSoldPercent =
    product.flashStockTotal && product.flashStockSold
      ? Math.min(96, Math.round((product.flashStockSold / product.flashStockTotal) * 100))
      : 68
  const stockRemaining =
    product.flashStockTotal && product.flashStockSold
      ? Math.max(1, product.flashStockTotal - product.flashStockSold)
      : product.stockCount

  function handleAddToCart(event) {
    event.preventDefault()
    event.stopPropagation()
    addItem(product)
    showToast(`${product.shortName} added to cart`, 'success')
  }

  function handleToggleWishlist(event) {
    event.preventDefault()
    event.stopPropagation()
    const added = toggleWishlist(product.id)
    showToast(
      added ? `Saved ${product.shortName} to wishlist` : `Removed from wishlist`,
      'info',
    )
  }

  return (
    <article className={`${styles.card} ${isFlash ? styles.flashCard : ''}`}>
      <div className={styles.mediaWrap}>
        <Link to={`/product/${product.slug}`} className={styles.imageLink}>
          <img
            src={product.images[0]}
            alt={product.shortName}
            loading="lazy"
            className={styles.image}
          />
        </Link>

        {discount > 0 && (
          <span className={styles.discountBadge}>-{discount}%</span>
        )}

        {!discount && product.badge && (
          <span className={styles.tagBadge}>{product.badge}</span>
        )}

        <button
          type="button"
          className={`${styles.wishlistBtn} ${wishlisted ? styles.wishlisted : ''}`}
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {isFlash && (
          <button
            type="button"
            className={styles.quickAddBtn}
            onClick={handleAddToCart}
            aria-label={`Quick add ${product.shortName} to cart`}
            title="Quick add to cart"
          >
            <Plus size={16} />
          </button>
        )}
      </div>

      <div className={styles.body}>
        {!isFlash && <span className={styles.brand}>{product.brand}</span>}

        <Link to={`/product/${product.slug}`} className={styles.title}>
          {product.shortName}
        </Link>

        {!isFlash && (
          <div className={styles.ratingRow}>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        )}

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatNaira(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className={styles.oldPrice}>{formatNaira(product.originalPrice)}</span>
          )}
        </div>

        {isFlash ? (
          <div className={styles.stockWrap}>
            <div className={styles.stockTrack}>
              <div
                className={styles.stockFill}
                style={{ width: `${stockSoldPercent}%` }}
              />
            </div>
            <span className={styles.stockLabel}>{stockRemaining} items left</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={
              variant === 'catalog' ? styles.catalogCta : styles.solidCta
            }
          >
            <ShoppingCart size={15} />
            <span>{product.inStock ? 'Add to cart' : 'Out of stock'}</span>
          </button>
        )}
      </div>
    </article>
  )
}
