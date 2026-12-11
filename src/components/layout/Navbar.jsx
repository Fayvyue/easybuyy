import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Flame,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react'
import { CATEGORIES } from '../../data/categories'
import { PRODUCTS } from '../../data/products'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useDebounce } from '../../hooks/useDebounce'
import { useTheme } from '../../hooks/useTheme'
import { useWishlist } from '../../hooks/useWishlist'
import { formatNaira } from '../../utils/formatters'
import { AnnouncementBar } from './AnnouncementBar'
import styles from './Navbar.module.css'

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { summary, openDrawer } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()

  const [searchTerm, setSearchTerm] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const searchRef = useRef(null)

  const debouncedTerm = useDebounce(searchTerm, 180)

  const activeCategory = useMemo(() => {
    const params = new URLSearchParams(location.search)
    return params.get('category') || ''
  }, [location.search])

  const isFlashRoute = useMemo(() => {
    const params = new URLSearchParams(location.search)
    return params.get('deal') === 'flash'
  }, [location.search])

  const quickResults = useMemo(() => {
    const q = debouncedTerm.trim().toLowerCase()
    if (q.length < 2) return []
    return PRODUCTS.filter((product) =>
      `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(q),
    ).slice(0, 5)
  }, [debouncedTerm])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  function handleSearchSubmit(event) {
    event.preventDefault()
    const trimmed = searchTerm.trim()
    setShowDropdown(false)
    setMobileMenuOpen(false)
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/shop')
    }
  }

  return (
    <header className={styles.header}>
      <AnnouncementBar />

      <div className={styles.mainBar}>
        <div className={`container ${styles.mainInner}`}>
          <div className={styles.brandGroup}>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link to="/" className={styles.logo} onClick={() => setMobileMenuOpen(false)}>
              <span className={styles.logoBadge} aria-hidden="true">
                <ShoppingBag size={18} />
              </span>
              <span className={styles.logoText}>
                Easy<span>Buyy</span>
              </span>
            </Link>
          </div>

          <div className={styles.searchWrap} ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className={styles.searchForm} role="search">
              <Search size={17} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setShowDropdown(true)
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search products, brands and categories"
                className={styles.searchInput}
                aria-label="Search products, brands and categories"
              />
              {searchTerm && (
                <button
                  type="button"
                  className={styles.clearSearchBtn}
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </form>

            {showDropdown && quickResults.length > 0 && (
              <div className={styles.searchDropdown}>
                {quickResults.map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    className={styles.searchItem}
                    onClick={() => {
                      setShowDropdown(false)
                      setSearchTerm('')
                    }}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.shortName}
                      className={styles.searchThumb}
                    />
                    <div className={styles.searchMeta}>
                      <span className={styles.searchTitle}>{product.shortName}</span>
                      <span className={styles.searchBrand}>{product.brand}</span>
                    </div>
                    <span className={styles.searchPrice}>{formatNaira(product.price)}</span>
                  </Link>
                ))}
                <button
                  type="button"
                  className={styles.searchAllBtn}
                  onClick={handleSearchSubmit}
                >
                  View all results for &ldquo;{searchTerm}&rdquo;
                </button>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link to="/account" className={styles.actionLink}>
              <User size={18} />
              <span className={styles.actionLabel}>
                {user ? user.name.split(' ')[0] : 'Account'}
              </span>
            </Link>

            <Link to="/wishlist" className={styles.actionLink}>
              <span className={styles.iconBadgeWrap}>
                <Heart size={18} />
                {wishlistCount > 0 && <span className={styles.dotBadge}>{wishlistCount}</span>}
              </span>
              <span className={styles.actionLabel}>Wishlist</span>
            </Link>

            <button
              type="button"
              className={styles.cartBtn}
              onClick={openDrawer}
              aria-label={`Open shopping cart with ${summary.itemCount} items`}
            >
              <ShoppingCart size={17} />
              <span>Cart ({summary.itemCount})</span>
            </button>
          </div>
        </div>
      </div>

      <nav className={styles.categoryBar} aria-label="Store categories">
        <div className={`container ${styles.categoryInner}`}>
          <Link
            to="/shop"
            className={`${styles.categoryLink} ${
              location.pathname === '/shop' && !activeCategory && !isFlashRoute
                ? styles.categoryActive
                : ''
            }`}
          >
            All categories
          </Link>

          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className={`${styles.categoryLink} ${
                activeCategory === category.id ? styles.categoryActive : ''
              }`}
            >
              {category.name}
            </Link>
          ))}

          <Link
            to="/shop?deal=flash"
            className={`${styles.categoryLink} ${styles.flashLink} ${
              isFlashRoute ? styles.categoryActive : ''
            }`}
          >
            <Flame size={14} />
            Flash sales
          </Link>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <div className={styles.mobileSection}>
            <p className={styles.mobileHeading}>Browse categories</p>
            <Link
              to="/shop"
              className={styles.mobileLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              All products
            </Link>
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                to={`/shop?category=${category.id}`}
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                {category.name}
              </Link>
            ))}
            <Link
              to="/shop?deal=flash"
              className={styles.mobileLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              Flash sales
            </Link>
          </div>

          <div className={styles.mobileSection}>
            <p className={styles.mobileHeading}>Your EasyBuyy</p>
            <Link
              to="/orders"
              className={styles.mobileLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              My orders
            </Link>
            <Link
              to="/wishlist"
              className={styles.mobileLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              Wishlist ({wishlistCount})
            </Link>
            <Link
              to="/account"
              className={styles.mobileLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              Account
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
