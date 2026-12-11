import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react'
import styles from './FunnelHeader.module.css'

export function FunnelHeader() {
  const { pathname } = useLocation()
  const isCart = pathname === '/cart'
  const isCheckout = pathname === '/checkout'
  const isConfirmation = pathname.startsWith('/order-confirmation')

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoBadge} aria-hidden="true">
            <ShoppingBag size={17} />
          </span>
          <span className={styles.logoText}>
            Easy<span>Buyy</span>
          </span>
        </Link>

        {isCart ? (
          <Link to="/shop" className={styles.continueLink}>
            <ArrowLeft size={15} />
            Continue shopping
          </Link>
        ) : (
          <nav className={styles.stepper} aria-label="Checkout progress">
            <Link to="/cart" className={`${styles.step} ${styles.stepDone}`}>
              <Check size={14} />
              <span>Cart</span>
            </Link>
            <span className={styles.stepSep} aria-hidden="true" />
            <span
              className={`${styles.step} ${
                isCheckout ? styles.stepActive : isConfirmation ? styles.stepDone : ''
              }`}
            >
              {isConfirmation ? <Check size={14} /> : <span className={styles.stepNum}>2</span>}
              <span>Delivery &amp; payment</span>
            </span>
            <span className={styles.stepSep} aria-hidden="true" />
            <span className={`${styles.step} ${isConfirmation ? styles.stepActive : ''}`}>
              <span className={styles.stepNum}>3</span>
              <span>Confirmation</span>
            </span>
          </nav>
        )}
      </div>
    </header>
  )
}
