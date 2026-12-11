import { Heart } from 'lucide-react'
import { ProductCard } from '../components/product/ProductCard'
import { EmptyState } from '../components/ui/EmptyState'
import { PRODUCTS } from '../data/products'
import { useWishlist } from '../hooks/useWishlist'
import styles from './AccountPages.module.css'

export function WishlistPage() {
  const { wishlistIds } = useWishlist()
  const savedProducts = PRODUCTS.filter((product) => wishlistIds.includes(product.id))

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Your wishlist</h1>
          <p className={styles.subtitle}>
            {savedProducts.length}{' '}
            {savedProducts.length === 1 ? 'saved item' : 'saved items'} ready whenever
            you are
          </p>
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={<Heart size={28} />}
          title="No saved items yet"
          description="Tap the heart icon on any product or 'Save for later' in your cart to keep track of favourites."
          actionLabel="Explore EasyBuyy"
          actionTo="/shop"
        />
      ) : (
        <div className={styles.productGrid}>
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="recommended" />
          ))}
        </div>
      )}
    </div>
  )
}
