import { useCallback, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateOrderId } from '../utils/formatters'
import { AuthContext, DEMO_USER } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('easybuyy_user_v1', null)
  const [orders, setOrders] = useLocalStorage('easybuyy_orders_v1', [])
  const [customReviews, setCustomReviews] = useLocalStorage('easybuyy_reviews_v1', {})

  const signIn = useCallback(
    ({ email, name }) => {
      const cleanName =
        name?.trim() ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase())
      const nextUser = {
        ...DEMO_USER,
        name: cleanName,
        email: email.trim().toLowerCase(),
        memberSince: new Date().toISOString(),
      }
      setUser(nextUser)
      return nextUser
    },
    [setUser],
  )

  const signInDemo = useCallback(() => {
    setUser(DEMO_USER)
    return DEMO_USER
  }, [setUser])

  const updateProfile = useCallback(
    (updates) => {
      setUser((prev) => (prev ? { ...prev, ...updates } : { ...DEMO_USER, ...updates }))
    },
    [setUser],
  )

  const signOut = useCallback(() => {
    setUser(null)
  }, [setUser])

  const createOrder = useCallback(
    (orderPayload) => {
      const newOrder = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
        ...orderPayload,
      }
      setOrders((prev) => [newOrder, ...prev])
      return newOrder
    },
    [setOrders],
  )

  const getOrderById = useCallback(
    (orderId) => orders.find((order) => order.id === orderId) || null,
    [orders],
  )

  const addProductReview = useCallback(
    (productId, review) => {
      const entry = {
        id: `rev-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        verified: true,
        ...review,
      }
      setCustomReviews((prev) => ({
        ...prev,
        [productId]: [entry, ...(prev[productId] || [])],
      }))
      return entry
    },
    [setCustomReviews],
  )

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      orders,
      customReviews,
      signIn,
      signInDemo,
      updateProfile,
      signOut,
      createOrder,
      getOrderById,
      addProductReview,
    }),
    [
      user,
      orders,
      customReviews,
      signIn,
      signInDemo,
      updateProfile,
      signOut,
      createOrder,
      getOrderById,
      addProductReview,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
