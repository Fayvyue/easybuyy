import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { PRODUCTS } from '../data/products'
import { useCart } from '../hooks/useCart'
import { CartProvider } from './CartProvider'

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>

describe('CartProvider & useCart', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('tracks separate variants and merges identical lines', () => {
    const phone = PRODUCTS[0]
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addItem(phone, { selectedColor: 'Obsidian Black', quantity: 1 })
      result.current.addItem(phone, { selectedColor: 'Obsidian Black', quantity: 2 })
      result.current.addItem(phone, { selectedColor: 'Midnight Blue', quantity: 1 })
    })

    expect(result.current.items).toHaveLength(2)
    expect(result.current.summary.itemCount).toBe(4)
  })

  it('updates quantities, applies promos, and persists to localStorage', () => {
    const product = PRODUCTS[4]
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addItem(product, { quantity: 1 })
    })

    const lineKey = result.current.items[0].lineKey

    act(() => {
      result.current.updateQuantity(lineKey, 3)
      const promoResult = result.current.applyPromo('EASY10')
      expect(promoResult.valid).toBe(true)
    })

    expect(result.current.summary.itemCount).toBe(3)
    expect(result.current.summary.discount).toBeGreaterThan(0)

    const saved = JSON.parse(window.localStorage.getItem('easybuyy_cart_v1'))
    expect(saved.items).toHaveLength(1)
    expect(saved.promoCode).toBe('EASY10')

    act(() => {
      result.current.clearCart()
    })
    expect(result.current.items).toHaveLength(0)
  })
})
