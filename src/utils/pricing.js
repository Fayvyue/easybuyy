import {
  DELIVERY_METHODS,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
} from '../data/promos'

/**
 * Validate a promo code against the current subtotal.
 */
export function validatePromoCode(rawCode, subtotal) {
  const code = String(rawCode || '')
    .trim()
    .toUpperCase()

  if (!code) {
    return { valid: false, error: 'Please enter a promo code.' }
  }

  const promo = PROMO_CODES[code]
  if (!promo) {
    return {
      valid: false,
      error: 'Invalid code. Try EASY10, SAVE5000, or FREESHIP.',
    }
  }

  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      error: `${promo.code} requires a minimum subtotal of ₦${promo.minSubtotal.toLocaleString('en-NG')}.`,
    }
  }

  return { valid: true, promo }
}

/**
 * Calculate cart subtotal, delivery fee, discount, free-delivery progress, and grand total.
 */
export function calculateCartSummary({
  items = [],
  promoCode = null,
  deliveryMethodId = 'door',
}) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const selectedMethod =
    DELIVERY_METHODS.find((method) => method.id === deliveryMethodId) ||
    DELIVERY_METHODS[0]

  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100),
  )

  const promo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : null
  const isPromoActive = Boolean(promo && subtotal >= promo.minSubtotal)

  let deliveryFee = selectedMethod.fee
  if (subtotal === 0 || qualifiesFreeDelivery || (isPromoActive && promo.type === 'shipping')) {
    deliveryFee = 0
  }

  let discount = 0
  if (isPromoActive) {
    if (promo.type === 'percent') {
      discount = Math.round((subtotal * promo.value) / 100)
    } else if (promo.type === 'fixed') {
      discount = Math.min(subtotal, promo.value)
    }
  }

  const total = Math.max(0, subtotal - discount + deliveryFee)

  return {
    itemCount,
    subtotal,
    deliveryFee,
    baseDeliveryFee: selectedMethod.fee,
    discount,
    total,
    qualifiesFreeDelivery,
    amountToFreeDelivery,
    freeDeliveryProgress,
    activePromo: isPromoActive ? promo : null,
  }
}
