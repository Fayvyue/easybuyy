import { Link } from 'react-router-dom'
import { CheckCircle2, Package, Truck } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatNaira } from '../utils/formatters'
import styles from './AccountPages.module.css'

export function OrdersPage() {
  const { orders } = useAuth()

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>My orders</h1>
          <p className={styles.subtitle}>
            Track recent purchases and inspect delivery details
          </p>
        </div>
        <Link to="/shop" className={styles.primaryLinkBtn}>
          Continue shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package size={28} />}
          title="You haven't placed an order yet"
          description="Once you complete checkout, your order summary and tracking details will appear right here."
          actionLabel="Start shopping"
          actionTo="/shop"
        />
      ) : (
        <div className={styles.ordersList}>
          {orders.map((order) => (
            <article key={order.id} className={styles.orderCard}>
              <div className={styles.orderHead}>
                <div className={styles.orderMetaGroup}>
                  <div>
                    <span className={styles.metaLabel}>Order ID</span>
                    <strong>{order.id}</strong>
                  </div>
                  <div>
                    <span className={styles.metaLabel}>Date placed</span>
                    <strong>{formatDate(order.createdAt)}</strong>
                  </div>
                  <div>
                    <span className={styles.metaLabel}>Total</span>
                    <strong>{formatNaira(order.summary.total)}</strong>
                  </div>
                  <div>
                    <span className={styles.metaLabel}>Payment</span>
                    <strong>{order.paymentMethod.label}</strong>
                  </div>
                </div>

                <span className={styles.statusBadge}>
                  <CheckCircle2 size={14} />
                  {order.status}
                </span>
              </div>

              <div className={styles.orderBody}>
                <ul className={styles.orderItems}>
                  {order.items.map((item) => (
                    <li key={item.lineKey} className={styles.orderItemRow}>
                      <img src={item.image} alt={item.name} className={styles.orderThumb} />
                      <div className={styles.orderItemInfo}>
                        <Link to={`/product/${item.slug}`} className={styles.orderItemName}>
                          {item.name}
                        </Link>
                        <span>
                          Qty {item.quantity}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                          {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                        </span>
                      </div>
                      <span className={styles.orderItemPrice}>
                        {formatNaira(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className={styles.orderFooter}>
                  <span className={styles.deliveryInfo}>
                    <Truck size={15} />
                    {order.deliveryMethod.name} ({order.deliveryMethod.eta}) →{' '}
                    {order.shipping.city}, {order.shipping.state}
                  </span>
                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className={styles.receiptLink}
                  >
                    View receipt →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
