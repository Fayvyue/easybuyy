import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import { calculateDiscountPercent } from '../utils/formatters'

const PAGE_SIZE = 8

export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => {
    const brandsParam = searchParams.get('brands')
    return {
      query: searchParams.get('q') || '',
      category: searchParams.get('category') || 'all',
      deal: searchParams.get('deal') || '',
      brands: brandsParam ? brandsParam.split(',').filter(Boolean) : [],
      minPrice: searchParams.get('min') || '',
      maxPrice: searchParams.get('max') || '',
      minRating: Number(searchParams.get('rating') || 0),
      inStockOnly: searchParams.get('inStock') === '1',
      freeDeliveryOnly: searchParams.get('freeDelivery') === '1',
      sort: searchParams.get('sort') || 'popularity',
      page: Math.max(1, Number(searchParams.get('page') || 1)),
    }
  }, [searchParams])

  const updateParams = useCallback(
    (updater, { resetPage = true } = {}) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        updater(next)
        if (resetPage) {
          next.delete('page')
        }
        return next
      })
    },
    [setSearchParams],
  )

  const setFilterValue = useCallback(
    (key, value) => {
      updateParams((params) => {
        if (!value || value === 'all' || value === 'popularity') {
          params.delete(key)
        } else {
          params.set(key, String(value))
        }
      })
    },
    [updateParams],
  )

  const toggleBrand = useCallback(
    (brand) => {
      updateParams((params) => {
        const existing = (params.get('brands') || '').split(',').filter(Boolean)
        const nextBrands = existing.includes(brand)
          ? existing.filter((b) => b !== brand)
          : [...existing, brand]
        if (nextBrands.length === 0) {
          params.delete('brands')
        } else {
          params.set('brands', nextBrands.join(','))
        }
      })
    },
    [updateParams],
  )

  const applyFilterPatch = useCallback(
    (patch) => {
      updateParams((params) => {
        Object.entries(patch).forEach(([key, value]) => {
          if (
            value === null ||
            value === undefined ||
            value === '' ||
            value === false ||
            value === 0 ||
            value === 'all' ||
            (Array.isArray(value) && value.length === 0)
          ) {
            params.delete(key)
          } else if (Array.isArray(value)) {
            params.set(key, value.join(','))
          } else if (value === true) {
            params.set(key, '1')
          } else {
            params.set(key, String(value))
          }
        })
      })
    },
    [updateParams],
  )

  const setPage = useCallback(
    (nextPage) => {
      updateParams(
        (params) => {
          if (nextPage <= 1) {
            params.delete('page')
          } else {
            params.set('page', String(nextPage))
          }
        },
        { resetPage: false },
      )
    },
    [updateParams],
  )

  const clearAllFilters = useCallback(() => {
    setSearchParams({})
  }, [setSearchParams])

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const minVal = filters.minPrice !== '' ? Number(filters.minPrice) : null
    const maxVal = filters.maxPrice !== '' ? Number(filters.maxPrice) : null

    const list = PRODUCTS.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) {
        return false
      }
      if (filters.deal === 'flash' && !product.isFlashSale) {
        return false
      }
      if (q) {
        const haystack = `${product.name} ${product.shortName} ${product.brand} ${product.category} ${product.description}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
        return false
      }
      if (minVal !== null && !Number.isNaN(minVal) && product.price < minVal) {
        return false
      }
      if (maxVal !== null && !Number.isNaN(maxVal) && product.price > maxVal) {
        return false
      }
      if (filters.minRating > 0 && product.rating < filters.minRating) {
        return false
      }
      if (filters.inStockOnly && !product.inStock) {
        return false
      }
      if (filters.freeDeliveryOnly && !product.freeDelivery) {
        return false
      }
      return true
    })

    const sorted = [...list]
    switch (filters.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        break
      case 'discount':
        sorted.sort(
          (a, b) =>
            calculateDiscountPercent(b.originalPrice, b.price) -
            calculateDiscountPercent(a.originalPrice, a.price),
        )
        break
      case 'popularity':
      default:
        sorted.sort((a, b) => b.reviewCount - a.reviewCount)
        break
    }

    return sorted
  }, [filters])

  const totalCount = filteredProducts.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const currentPage = Math.min(filters.page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE)

  return {
    filters,
    filteredProducts,
    paginatedProducts,
    totalCount,
    totalPages,
    currentPage,
    pageSize: PAGE_SIZE,
    setFilterValue,
    toggleBrand,
    applyFilterPatch,
    setPage,
    clearAllFilters,
  }
}
