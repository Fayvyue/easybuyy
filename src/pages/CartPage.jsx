import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  Lock,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { FREE_DELIVERY_THRESHOLD } from '../data/promos'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { useWishlist } from '../hooks/useWishlist'
import { formatNaira } from '../utils/formatters'
import styles from './CartPage.module.css'

export function CartPage() {
  const {
    items,
    summary,
    updateQuantity,
    removeItem,
    applyPromo,
    removePromo,
  } = useCart()
  const { addToWishlist } = useWishlist()
  const { showToast } = useToast()

  const [promoInput, setPromoInput] = useState('')
  const [promoError, setPromoError] = useState('')

  function handleSaveForLater(item) {
    addToWishlist(item.productId)
    removeItem(item.lineKey)
    showToast(`Saved ${item.name} to your wishlist`, 'info')
  }

  function handlePromoSubmit(event) {
    event.preventDefault()
    const result = applyPromo(promoInput)
    if (!result.valid) {
      setPromoError(result.error)
      return
    }
    setPromoError('')
    setPromoInput('')
    showToast(`Promo ${result.promo.code} applied!`, 'success')
  }

  if (items.length === 0) {
    return (
      <div className={`container ${styles.page}`}>
        <h1 className={styles.title}>Your cart (0 items)</h1>
        <EmptyState
          icon={<ShoppingCart size={28} />}
          title="Your shopping cart is empty"
          description="Browse our phones, fashion, home essentials & groceries — free delivery on orders above ₦75,000."
          actionLabel="Explore products"
          actionTo="/shop"
        />
      </div>
    )
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>
        Your cart ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})
      </h1>

      {/* Free Delivery Progress Banner */}
      <div className={styles.deliveryStrip}>
        <div className={styles.deliveryRow}>
          <Truck size={17} />
          {summary.qualifiesFreeDelivery ? (
            <span>
              Awesome! Your order qualifies for <strong>FREE door delivery</strong>.
            </span>
          ) : (
            <span>
              Add <strong>{formatNaira(summary.amountToFreeDelivery)}</strong> more to
              unlock <strong>FREE delivery</strong> (orders{' '}
              {formatNaira(FREE_DELIVERY_THRESHOLD)}+)
            </span>
          )}
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${summary.freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      <div className={styles.layout}>
        {/* Items Card */}
        <section className={styles.itemsCard} aria-label="Cart items">
          {items.map((item) => (
            <article key={item.lineKey} className={styles.row}>
              <Link to={`/product/${item.slug}`} className={styles.thumbWrap}>
                <img src={item.image} alt={item.name} className={styles.thumb} />
              </Link>

              <div className={styles.details}>
                <Link to={`/product/${item.slug}`} className={styles.itemName}>
                  {item.name}
                </Link>
                <div className={styles.meta}>
                  {item.selectedColor && <span>Colour: {item.selectedColor}</span>}
                  {item.selectedSize && <span>Option: {item.selectedSize}</span>}
                </div>
                <span className={styles.stockText}>In stock</span>

                <div className={styles.itemActions}>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeItem(item.lineKey)}
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                  <button
                    type="button"
                    className={styles.saveBtn}
                    onClick={() => handleSaveForLater(item)}
                  >
                    <Heart size={13} />
                    Save for later
                  </button>
                </div>
              </div>

              <div className={styles.qtyPriceCol}>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.lineKey, item.quantity - 1)}
                    aria-label={`Decrease quantity for ${item.name}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.lineKey, item.quantity + 1)}
                    aria-label={`Increase quantity for ${item.name}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className={styles.priceStack}>
                  <span className={styles.lineTotal}>
                    {formatNaira(item.price * item.quantity)}
                  </span>
                  {item.quantity > 1 && (
                    <span className={styles.unitPrice}>
                      {formatNaira(item.price)} each
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Order Summary Card */}
        <aside className={styles.summaryCard} aria-label="Order summary">
          <h2>Order summary</h2>

          <div className={styles.summaryLines}>
            <div className={styles.summaryLine}>
              <span>
                Subtotal ({summary.itemCount}{' '}
                {summary.itemCount === 1 ? 'item' : 'items'})
              </span>
              <strong>{formatNaira(summary.subtotal)}</strong>
            </div>

            <div className={styles.summaryLine}>
              <span>Delivery</span>
              <span>
                {summary.deliveryFee === 0 ? (
                  <strong className={styles.freeTag}>FREE</strong>
                ) : (
                  'Calculated at checkout'
                )}
              </span>
            </div>

            {summary.discount > 0 && (
              <div className={`${styles.summaryLine} ${styles.discountLine}`}>
                <span>Discount ({summary.activePromo?.code})</span>
                <strong>−{formatNaira(summary.discount)}</strong>
              </div>
            )}
          </div>

          {/* Promo Form */}
          <form onSubmit={handlePromoSubmit} className={styles.promoForm}>
            <div className={styles.promoInputRow}>
              <input
                type="text"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value)
                  if (promoError) setPromoError('')
                }}
                placeholder="Promo code (try EASY10)"
                aria-label="Promo code"
                className={styles.promoInput}
              />
              <button type="submit" className={styles.promoBtn}>
                Apply
              </button>
            </div>
            {promoError && <p className={styles.promoError}>{promoError}</p>}
            {summary.activePromo && (
              <div className={styles.activePromoChip}>
                <span>
                  <Tag size={12} />
                  {summary.activePromo.code}: {summary.activePromo.label}
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  aria-label="Remove promo code"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </form>

          <div className={styles.totalRow}>
            <span>Total</span>
            <strong>{formatNaira(summary.subtotal - summary.discount)}</strong>
          </div>

          <Link to="/checkout" className={styles.checkoutBtn}>
            Proceed to checkout
          </Link>

          <p className={styles.secureNote}>
            <Lock size={13} />
            Secure checkout · Card, bank transfer or pay on delivery
          </p>
        </aside>
      </div>
    </div>
  )
}
