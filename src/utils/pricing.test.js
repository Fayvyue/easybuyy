import { describe, expect, it } from 'vitest'
import { calculateDiscountPercent, formatNaira } from './formatters'
import { calculateCartSummary, validatePromoCode } from './pricing'

describe('formatters', () => {
  it('formats Nigerian Naira amounts cleanly', () => {
    expect(formatNaira(185000)).toBe('₦185,000')
    expect(formatNaira(0)).toBe('₦0')
  })

  it('computes discount percentage accurately', () => {
    expect(calculateDiscountPercent(60000, 42000)).toBe(30)
    expect(calculateDiscountPercent(20000, 20000)).toBe(0)
    expect(calculateDiscountPercent(null, 15000)).toBe(0)
  })
})

describe('pricing & promo codes', () => {
  const sampleItems = [
    { price: 25000, quantity: 2 }, // 50,000
  ]

  it('charges door delivery below ₦75,000 and waives it at or above ₦75,000', () => {
    const under = calculateCartSummary({ items: sampleItems, deliveryMethodId: 'door' })
    expect(under.subtotal).toBe(50000)
    expect(under.deliveryFee).toBe(3500)
    expect(under.qualifiesFreeDelivery).toBe(false)
    expect(under.amountToFreeDelivery).toBe(25000)
    expect(under.total).toBe(53500)

    const over = calculateCartSummary({
      items: [{ price: 80000, quantity: 1 }],
      deliveryMethodId: 'door',
    })
    expect(over.deliveryFee).toBe(0)
    expect(over.qualifiesFreeDelivery).toBe(true)
    expect(over.total).toBe(80000)
  })

  it('supports pickup station delivery fee', () => {
    const pickup = calculateCartSummary({
      items: sampleItems,
      deliveryMethodId: 'pickup',
    })
    expect(pickup.deliveryFee).toBe(1500)
    expect(pickup.total).toBe(51500)
  })

  it('validates and applies EASY10, SAVE5000, and FREESHIP promo codes', () => {
    expect(validatePromoCode('invalid', 50000).valid).toBe(false)
    expect(validatePromoCode('SAVE5000', 30000).valid).toBe(false)
    expect(validatePromoCode('SAVE5000', 50000).valid).toBe(true)

    const withPercent = calculateCartSummary({
      items: sampleItems,
      promoCode: 'EASY10',
      deliveryMethodId: 'door',
    })
    expect(withPercent.discount).toBe(5000)
    expect(withPercent.total).toBe(48500)

    const withFreeShip = calculateCartSummary({
      items: sampleItems,
      promoCode: 'FREESHIP',
      deliveryMethodId: 'door',
    })
    expect(withFreeShip.deliveryFee).toBe(0)
    expect(withFreeShip.total).toBe(50000)
  })
})
