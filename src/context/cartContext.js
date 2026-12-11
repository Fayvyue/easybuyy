import { createContext } from 'react'

export const CartContext = createContext(null)

export const CART_STORAGE_KEY = 'easybuyy_cart_v1'

export function buildCartLineKey(productId, selectedColor = '', selectedSize = '') {
  return `${productId}::${selectedColor || ''}::${selectedSize || ''}`
}

export const initialCartState = {
  items: [],
  promoCode: null,
  deliveryMethodId: 'door',
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity = 1, selectedColor = '', selectedSize = '' } = action.payload
      const resolvedColor =
        selectedColor || (product.colors?.[0]?.name ?? '')
      const resolvedSize =
        selectedSize || (product.sizes?.[0] ?? '')
      const lineKey = buildCartLineKey(product.id, resolvedColor, resolvedSize)

      const existingIndex = state.items.findIndex((item) => item.lineKey === lineKey)
      if (existingIndex >= 0) {
        const updated = state.items.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                quantity: Math.min(99, item.quantity + quantity),
              }
            : item,
        )
        return { ...state, items: updated }
      }

      const newItem = {
        lineKey,
        productId: product.id,
        slug: product.slug,
        name: product.shortName || product.name,
        fullName: product.name,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images[0],
        inStock: product.inStock,
        selectedColor: resolvedColor,
        selectedSize: resolvedSize,
        quantity: Math.max(1, Math.min(99, quantity)),
      }

      return { ...state, items: [...state.items, newItem] }
    }

    case 'UPDATE_QTY': {
      const { lineKey, quantity } = action.payload
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.lineKey !== lineKey),
        }
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: Math.min(99, quantity) }
            : item,
        ),
      }
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((item) => item.lineKey !== action.payload),
      }
    }

    case 'APPLY_PROMO': {
      return {
        ...state,
        promoCode: action.payload,
      }
    }

    case 'REMOVE_PROMO': {
      return {
        ...state,
        promoCode: null,
      }
    }

    case 'SET_DELIVERY_METHOD': {
      return {
        ...state,
        deliveryMethodId: action.payload,
      }
    }

    case 'CLEAR_CART': {
      return {
        ...initialCartState,
        deliveryMethodId: state.deliveryMethodId,
      }
    }

    default:
      return state
  }
}
