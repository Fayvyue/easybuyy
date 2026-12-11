import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, MapPin, Package, ShoppingBag, Truck } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatNaira } from '../utils/formatters'
import styles from './OrderConfirmationPage.module.css'

export function OrderConfirmationPage() {
  const { orderId } = useParams()
  const { getOrderById } = useAuth()
  const order = getOrderById(orderId)

  if (!order) {
    return (
      <div className={`container ${styles.page}`}>
        <EmptyState
          icon={<Package size={28} />}
          title="Order not found"
          description="We could not find that order reference in this browser session."
          actionLabel="View my orders"
          actionTo="/orders"
        />
      </div>
    )
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.card}>
        <div className={styles.successHeader}>
          <div className={styles.checkBadge}>
            <CheckCircle2 size={36} />
          </div>
          <h1>Thank you, {order.shipping.fullName.split(' ')[0]}!</h1>
          <p className={styles.subtitle}>
            Your EasyBuyy order has been confirmed and is being prepared for dispatch.
          </p>
          <div className={styles.orderPill}>
            Order Reference: <strong>{order.id}</strong> · Placed{' '}
            {formatDate(order.createdAt)}
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoBox}>
            <h3>
              <MapPin size={15} /> Delivery address
            </h3>
            <p>{order.shipping.fullName}</p>
            <p>{order.shipping.street}</p>
            <p>
              {order.shipping.city}, {order.shipping.state}
            </p>
            <p>{order.shipping.phone}</p>
          </div>

          <div className={styles.infoBox}>
            <h3>
              <Truck size={15} /> Shipping &amp; Payment
            </h3>
            <p>
              <strong>Method:</strong> {order.deliveryMethod.name}
            </p>
            <p>
              <strong>ETA:</strong> {order.deliveryMethod.eta}
            </p>
            <p>
              <strong>Payment:</strong> {order.paymentMethod.label}
            </p>
          </div>
        </div>

        <div className={styles.itemsSection}>
          <h3>Items ordered ({order.summary.itemCount})</h3>
          <ul className={styles.itemsList}>
            {order.items.map((item) => (
              <li key={item.lineKey} className={styles.itemRow}>
                <img src={item.image} alt={item.name} className={styles.thumb} />
                <div className={styles.itemCopy}>
                  <strong>{item.name}</strong>
                  <span>
                    Qty {item.quantity}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                    {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                  </span>
                </div>
                <span className={styles.itemPrice}>
                  {formatNaira(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.totals}>
            <div>
              <span>Subtotal</span>
              <span>{formatNaira(order.summary.subtotal)}</span>
            </div>
            <div>
              <span>Delivery</span>
              <span>
                {order.summary.deliveryFee === 0
                  ? 'FREE'
                  : formatNaira(order.summary.deliveryFee)}
              </span>
            </div>
            {order.summary.discount > 0 && (
              <div className={styles.discountRow}>
                <span>Discount ({order.summary.promoCode})</span>
                <span>−{formatNaira(order.summary.discount)}</span>
              </div>
            )}
            <div className={styles.grandTotal}>
              <span>Total paid / due</span>
              <strong>{formatNaira(order.summary.total)}</strong>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Link to="/orders" className={styles.secondaryBtn}>
            <Package size={16} />
            Track &amp; view orders
          </Link>
          <Link to="/shop" className={styles.primaryBtn}>
            <ShoppingBag size={16} />
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
