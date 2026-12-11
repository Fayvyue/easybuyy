import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useToast } from '../../hooks/useToast'
import styles from './Footer.module.css'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { showToast } = useToast()
  const [email, setEmail] = useState('')

  function handleSubscribe(event) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      showToast('Please enter a valid email address.', 'error')
      return
    }
    setEmail('')
    showToast('Subscribed! Watch your inbox for weekly EasyBuyy deals.', 'success')
  }

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brandCol}>
          <Link to="/" className={styles.logo}>
            <span className={styles.logoIcon}>
              <ShoppingBag size={17} />
            </span>
            <span>EasyBuyy</span>
          </Link>
          <p className={styles.tagline}>
            Shop smarter, pay easier. Everyday essentials, tech, fashion &amp; fresh
            groceries delivered reliably across Nigeria.
          </p>
          <div className={styles.paymentPills}>
            <span>Visa</span>
            <span>Mastercard</span>
            <span>Verve</span>
            <span>Pay on Delivery</span>
          </div>
        </div>

        <div>
          <h3 className={styles.heading}>Help</h3>
          <ul className={styles.links}>
            <li>
              <Link to="/orders">Track order</Link>
            </li>
            <li>
              <Link to="/shop">Shipping &amp; delivery</Link>
            </li>
            <li>
              <Link to="/account">Returns (14 days)</Link>
            </li>
            <li>
              <Link to="/cart">Shopping cart</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className={styles.heading}>Shop</h3>
          <ul className={styles.links}>
            <li>
              <Link to="/shop?category=phones-tablets">Phones &amp; Tablets</Link>
            </li>
            <li>
              <Link to="/shop?category=electronics">Electronics</Link>
            </li>
            <li>
              <Link to="/shop?category=fashion">Fashion</Link>
            </li>
            <li>
              <Link to="/shop?deal=flash">Weekend Flash Sales</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className={styles.heading}>Get deals by email</h3>
          <p className={styles.newsText}>
            Be the first to know about flash sales, new arrivals, and exclusive promo
            codes.
          </p>
          <form onSubmit={handleSubscribe} className={styles.newsForm} noValidate>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              aria-label="Email address for deals"
              className={styles.newsInput}
            />
            <button type="submit" className={styles.newsBtn}>
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={`container ${styles.bottomInner}`}>
          <span>© {CURRENT_YEAR} EasyBuyy Marketplace. All rights reserved.</span>
          <span className={styles.bottomNote}>
            Built with React 19 · Fast delivery · Secure checkout
          </span>
        </div>
      </div>
    </footer>
  )
}
