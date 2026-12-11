import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { calculateCartSummary, validatePromoCode } from '../utils/pricing'
import {
  CART_STORAGE_KEY,
  CartContext,
  cartReducer,
  initialCartState,
} from './cartContext'

function loadInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.items)) {
        return {
          items: parsed.items,
          promoCode: parsed.promoCode || null,
          deliveryMethodId: parsed.deliveryMethodId || 'door',
        }
      }
    }
  } catch {
    // Fallback to empty cart if storage fails
  }
  return initialCartState
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialCart)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const addItem = useCallback((product, options = {}) => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        product,
        quantity: options.quantity ?? 1,
        selectedColor: options.selectedColor ?? '',
        selectedSize: options.selectedSize ?? '',
      },
    })
  }, [])

  const updateQuantity = useCallback((lineKey, quantity) => {
    dispatch({ type: 'UPDATE_QTY', payload: { lineKey, quantity } })
  }, [])

  const removeItem = useCallback((lineKey) => {
    dispatch({ type: 'REMOVE_ITEM', payload: lineKey })
  }, [])

  const setDeliveryMethod = useCallback((methodId) => {
    dispatch({ type: 'SET_DELIVERY_METHOD', payload: methodId })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' })
  }, [])

  const summary = useMemo(
    () =>
      calculateCartSummary({
        items: state.items,
        promoCode: state.promoCode,
        deliveryMethodId: state.deliveryMethodId,
      }),
    [state.items, state.promoCode, state.deliveryMethodId],
  )

  const applyPromo = useCallback(
    (code) => {
      const result = validatePromoCode(code, summary.subtotal)
      if (!result.valid) {
        return result
      }
      dispatch({ type: 'APPLY_PROMO', payload: result.promo.code })
      return result
    },
    [summary.subtotal],
  )

  const removePromo = useCallback(() => {
    dispatch({ type: 'REMOVE_PROMO' })
  }, [])

  const value = useMemo(
    () => ({
      items: state.items,
      promoCode: state.promoCode,
      deliveryMethodId: state.deliveryMethodId,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      applyPromo,
      removePromo,
      setDeliveryMethod,
      clearCart,
    }),
    [
      state.items,
      state.promoCode,
      state.deliveryMethodId,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      applyPromo,
      removePromo,
      setDeliveryMethod,
      clearCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
