import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import { ProductCard } from '../components/product/ProductCard'
import { CATEGORIES } from '../data/categories'
import { PRODUCTS } from '../data/products'
import { useCountdown } from '../hooks/useCountdown'
import styles from './HomePage.module.css'

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'Fast delivery',
    description: 'Clear 1–4 day delivery timelines shown right at checkout.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payment',
    description: 'Pay safely via Visa, Mastercard, Verve, transfer or pay on delivery.',
  },
  {
    icon: RotateCcw,
    title: 'Easy returns',
    description: 'Hassle-free returns within 14 days on eligible orders.',
  },
  {
    icon: Headphones,
    title: '24/7 support',
    description: 'Friendly local support ready to help whenever you need us.',
  },
]

export function HomePage() {
  const countdown = useCountdown()

  const categoryCounts = useMemo(() => {
    const counts = {}
    PRODUCTS.forEach((product) => {
      counts[product.category] = (counts[product.category] || 0) + 1
    })
    return counts
  }, [])

  const flashSales = useMemo(
    () => PRODUCTS.filter((product) => product.isFlashSale).slice(0, 5),
    [],
  )

  const recommended = useMemo(
    () => PRODUCTS.filter((product) => product.recommended).slice(0, 8),
    [],
  )

  return (
    <div className={styles.page}>
      {/* Hero Bento Grid */}
      <section className={`container ${styles.heroSection}`}>
        <div className={styles.heroGrid}>
          <div className={styles.heroPrimary}>
            <div className={styles.heroContent}>
              <span className={styles.heroEyebrow}>
                <Sparkles size={13} />
                WEEKEND DEALS
              </span>
              <h1 className={styles.heroTitle}>
                Everything you need, delivered to your door
              </h1>
              <p className={styles.heroSubtitle}>
                Shop phones, fashion, home essentials, beauty &amp; fresh groceries at
                honest prices with pay-on-delivery convenience.
              </p>
              <div className={styles.heroCtas}>
                <Link to="/shop" className={styles.heroPrimaryBtn}>
                  Shop now
                  <ArrowRight size={16} />
                </Link>
                <Link to="/shop?deal=flash" className={styles.heroGhostBtn}>
                  Explore flash sales
                </Link>
              </div>
              <div className={styles.heroStats}>
                <div>
                  <strong>24+</strong>
                  <span>Curated items</span>
                </div>
                <div>
                  <strong>₦75k+</strong>
                  <span>Free delivery</span>
                </div>
                <div>
                  <strong>14 days</strong>
                  <span>Easy returns</span>
                </div>
              </div>
            </div>

            <div className={styles.heroVisual} aria-hidden="true">
              <div className={styles.heroMainTile}>
                <img src="/images/smartphone-blue.jpg" alt="" />
              </div>
              <div className={styles.heroSubStack}>
                <div className={styles.heroMiniTile}>
                  <img src="/images/headphones-wireless.webp" alt="" />
                </div>
                <div className={styles.heroMiniTile}>
                  <img src="/images/smartwatch.webp" alt="" />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.heroSide}>
            <Link
              to="/shop?category=phones-tablets"
              className={`${styles.promoCard} ${styles.promoWarm}`}
            >
              <div className={styles.promoCopy}>
                <span className={styles.promoTag}>LIMITED OFFER</span>
                <h2>Up to 35% off phones</h2>
                <span className={styles.promoLink}>
                  Browse phones <ArrowRight size={14} />
                </span>
              </div>
              <img
                src="/images/smartphone-black.jpg"
                alt="Smartphones on sale"
                className={styles.promoImage}
              />
            </Link>

            <Link
              to="/shop?category=fashion"
              className={`${styles.promoCard} ${styles.promoCool}`}
            >
              <div className={styles.promoCopy}>
                <span className={styles.promoTag}>FRESH DROPS</span>
                <h2>New in fashion</h2>
                <span className={styles.promoLink}>
                  See what&apos;s new <ArrowRight size={14} />
                </span>
              </div>
              <img
                src="/images/running-sneakers.jpg"
                alt="New fashion arrivals"
                className={styles.promoImage}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Shop by category</h2>
            <p className={styles.sectionSubtitle}>
              Six curated departments to cover every part of your day
            </p>
          </div>
          <Link to="/shop" className={styles.seeAllLink}>
            Browse all <ArrowRight size={15} />
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className={styles.categoryCard}
            >
              <div className={styles.categoryThumbWrap}>
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className={styles.categoryThumb}
                />
              </div>
              <span className={styles.categoryName}>{category.name}</span>
              <span className={styles.categoryCount}>
                {categoryCounts[category.id] || 0} products
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Sales */}
      <section className={`container ${styles.section}`}>
        <div className={styles.flashShell}>
          <div className={styles.flashHeader}>
            <div className={styles.flashTitleGroup}>
              <h2 className={styles.sectionTitle}>Flash sales</h2>
              <span className={styles.countdownPill} aria-live="off">
                <Clock size={13} />
                Ends in {countdown.formatted}
              </span>
            </div>
            <Link to="/shop?deal=flash" className={styles.seeAllLink}>
              See all <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.flashGrid}>
            {flashSales.map((product) => (
              <ProductCard key={product.id} product={product} variant="flash" />
            ))}
          </div>
        </div>
      </section>

      {/* Recommended for You — Balanced 2x4 Grid (8 items) */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Recommended for you</h2>
            <p className={styles.sectionSubtitle}>
              Top-rated everyday picks loved by EasyBuyy shoppers
            </p>
          </div>
          <Link to="/shop" className={styles.seeAllLink}>
            See all <ArrowRight size={15} />
          </Link>
        </div>

        <div className={styles.recommendedGrid}>
          {recommended.map((product) => (
            <ProductCard key={product.id} product={product} variant="recommended" />
          ))}
        </div>
      </section>

      {/* Trust & Value Strip */}
      <section className={`container ${styles.section}`}>
        <div className={styles.trustGrid}>
          {TRUST_ITEMS.map(({ icon: Icon, title, description }) => (
            <div key={title} className={styles.trustCard}>
              <div className={styles.trustIcon}>
                <Icon size={20} />
              </div>
              <div>
                <h3 className={styles.trustTitle}>{title}</h3>
                <p className={styles.trustDesc}>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
