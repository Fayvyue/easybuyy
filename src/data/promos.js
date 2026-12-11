export const PROMO_CODES = {
  EASY10: {
    code: 'EASY10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off your entire order',
  },
  SAVE5000: {
    code: 'SAVE5000',
    type: 'fixed',
    value: 5000,
    minSubtotal: 40000,
    label: '₦5,000 off orders above ₦40,000',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minSubtotal: 0,
    label: 'Free door delivery on this order',
  },
}

export const FREE_DELIVERY_THRESHOLD = 75000

export const DELIVERY_METHODS = [
  {
    id: 'door',
    name: 'Door delivery',
    description: 'Delivered straight to your address in 2–4 business days',
    fee: 3500,
    eta: '2–4 business days',
  },
  {
    id: 'pickup',
    name: 'Pickup station',
    description: 'Collect from a nearby EasyBuyy station in 1–3 business days',
    fee: 1500,
    eta: '1–3 business days',
  },
]
