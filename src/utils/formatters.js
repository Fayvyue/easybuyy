/**
 * Format a numeric amount in Nigerian Naira (e.g. ₦145,000)
 */
export function formatNaira(amount) {
  const safeValue = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0
  return `₦${safeValue.toLocaleString('en-NG')}`
}

/**
 * Compute discount percentage from original and sale price.
 */
export function calculateDiscountPercent(originalPrice, price) {
  if (!originalPrice || originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

/**
 * Format ISO date string nicely for orders & reviews.
 */
export function formatDate(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Generate a human-friendly EasyBuyy order reference.
 */
export function generateOrderId() {
  const year = new Date().getFullYear()
  const random = Math.floor(100000 + Math.random() * 900000)
  return `EBY-${year}-${random}`
}
