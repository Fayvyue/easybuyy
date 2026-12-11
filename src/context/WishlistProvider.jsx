import { useCallback, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { WishlistContext } from './wishlistContext'

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useLocalStorage('easybuyy_wishlist_v1', [])

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds],
  )

  const toggleWishlist = useCallback(
    (productId) => {
      let added = false
      setWishlistIds((prev) => {
        if (prev.includes(productId)) {
          added = false
          return prev.filter((id) => id !== productId)
        }
        added = true
        return [...prev, productId]
      })
      return added
    },
    [setWishlistIds],
  )

  const addToWishlist = useCallback(
    (productId) => {
      setWishlistIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]))
    },
    [setWishlistIds],
  )

  const removeFromWishlist = useCallback(
    (productId) => {
      setWishlistIds((prev) => prev.filter((id) => id !== productId))
    },
    [setWishlistIds],
  )

  const value = useMemo(
    () => ({
      wishlistIds,
      count: wishlistIds.length,
      isWishlisted,
      toggleWishlist,
      addToWishlist,
      removeFromWishlist,
    }),
    [wishlistIds, isWishlisted, toggleWishlist, addToWishlist, removeFromWishlist],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
