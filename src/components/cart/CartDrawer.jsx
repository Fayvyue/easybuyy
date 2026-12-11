import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { FREE_DELIVERY_THRESHOLD } from '../../data/promos'
import { useCart } from '../../hooks/useCart'
import { formatNaira } from '../../utils/formatters'
import styles from './CartDrawer.module.css'

export function CartDrawer() {
  const {
    items,
    summary,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart()

  useEffect(() => {
    if (!isDrawerOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeDrawer()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isDrawerOpen, closeDrawer])

  if (!isDrawerOpen) return null

  return (
    <div className={styles.overlay} onClick={closeDrawer} role="presentation">
      <aside
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <ShoppingBag size={19} />
            <h2>Your cart ({summary.itemCount})</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeDrawer}
            aria-label="Close cart drawer"
          >
            <X size={19} />
          </button>
        </div>

        {items.length > 0 && (
          <div className={styles.deliveryBanner}>
            <div className={styles.deliveryText}>
              <Truck size={15} />
              {summary.qualifiesFreeDelivery ? (
                <span>
                  You unlocked <strong>FREE delivery</strong> on this order!
                </span>
              ) : (
                <span>
                  Add <strong>{formatNaira(summary.amountToFreeDelivery)}</strong> more for{' '}
                  <strong>free delivery</strong> ({formatNaira(FREE_DELIVERY_THRESHOLD)}+)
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
        )}

        <div className={styles.content}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <ShoppingBag size={28} />
              </div>
              <h3>Your cart is empty</h3>
              <p>Discover deals across phones, fashion, home essentials &amp; more.</p>
              <Link to="/shop" className={styles.shopBtn} onClick={closeDrawer}>
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.lineKey} className={styles.item}>
                  <Link
                    to={`/product/${item.slug}`}
                    className={styles.thumbWrap}
                    onClick={closeDrawer}
                  >
                    <img src={item.image} alt={item.name} className={styles.thumb} />
                  </Link>
                  <div className={styles.itemInfo}>
                    <Link
                      to={`/product/${item.slug}`}
                      className={styles.itemName}
                      onClick={closeDrawer}
                    >
                      {item.name}
                    </Link>
                    <div className={styles.itemVariant}>
                      {[item.selectedColor, item.selectedSize].filter(Boolean).join(' · ') ||
                        item.brand}
                    </div>
                    <div className={styles.itemFooter}>
                      <div className={styles.stepper}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineKey, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineKey, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className={styles.linePrice}>
                        {formatNaira(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeItem(item.lineKey)}
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <strong>{formatNaira(summary.subtotal)}</strong>
            </div>
            <p className={styles.footerHint}>
              Delivery &amp; promo codes calculated on the cart and checkout screens.
            </p>
            <div className={styles.footerActions}>
              <Link to="/cart" className={styles.secondaryBtn} onClick={closeDrawer}>
                View full cart
              </Link>
              <Link to="/checkout" className={styles.primaryBtn} onClick={closeDrawer}>
                Proceed to checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
