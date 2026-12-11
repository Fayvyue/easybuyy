import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { ProductCard } from '../components/product/ProductCard'
import { EmptyState } from '../components/ui/EmptyState'
import { CATEGORIES, CATEGORY_MAP } from '../data/categories'
import { BRANDS } from '../data/products'
import { useProductFilters } from '../hooks/useProductFilters'
import { formatNaira } from '../utils/formatters'
import styles from './ShopPage.module.css'

export function ShopPage() {
  const {
    filters,
    paginatedProducts,
    totalCount,
    totalPages,
    currentPage,
    pageSize,
    setFilterValue,
    toggleBrand,
    applyFilterPatch,
    setPage,
    clearAllFilters,
  } = useProductFilters()

  const [priceDraft, setPriceDraft] = useState(null)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const minDraft = priceDraft ? priceDraft.min : filters.minPrice
  const maxDraft = priceDraft ? priceDraft.max : filters.maxPrice

  const activeCategoryObj =
    filters.category !== 'all' ? CATEGORY_MAP[filters.category] : null

  const pageTitle = filters.deal === 'flash'
    ? 'Flash sales'
    : activeCategoryObj
      ? activeCategoryObj.name
      : filters.query
        ? `Results for "${filters.query}"`
        : 'All products'

  const startNum = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endNum = Math.min(currentPage * pageSize, totalCount)

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.deal !== '' ||
    filters.query !== '' ||
    filters.brands.length > 0 ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.freeDeliveryOnly

  function handleApplyPrice(event) {
    event.preventDefault()
    applyFilterPatch({
      min: minDraft.trim(),
      max: maxDraft.trim(),
    })
    setPriceDraft(null)
    setMobileFiltersOpen(false)
  }

  function handleClearAll() {
    setPriceDraft(null)
    clearAllFilters()
  }

  return (
    <div className={`container ${styles.page}`}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        {activeCategoryObj ? (
          <>
            <Link to="/shop">Shop</Link>
            <span>/</span>
            <span className={styles.crumbCurrent}>{activeCategoryObj.name}</span>
          </>
        ) : (
          <span className={styles.crumbCurrent}>Shop</span>
        )}
      </nav>

      {/* Header row */}
      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>{pageTitle}</h1>
          {activeCategoryObj && (
            <p className={styles.subtitle}>{activeCategoryObj.description}</p>
          )}
        </div>
        <span className={styles.countText}>
          Showing {startNum}–{endNum} of {totalCount} products
        </span>
      </div>

      <div className={styles.layout}>
        {/* Filter Sidebar */}
        <aside
          className={`${styles.sidebar} ${
            mobileFiltersOpen ? styles.sidebarOpen : ''
          }`}
          aria-label="Product filters"
        >
          <div className={styles.sidebarHeader}>
            <h2>Filters</h2>
            <div className={styles.sidebarHeaderActions}>
              {hasActiveFilters && (
                <button
                  type="button"
                  className={styles.clearLink}
                  onClick={handleClearAll}
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                className={styles.closeMobileBtn}
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <form onSubmit={handleApplyPrice} className={styles.filterBody}>
            {/* Category */}
            <fieldset className={styles.filterGroup}>
              <legend className={styles.groupTitle}>Category</legend>
              <label className={styles.optionRow}>
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === 'all'}
                  onChange={() => setFilterValue('category', 'all')}
                />
                <span>All categories</span>
              </label>
              {CATEGORIES.map((cat) => (
                <label key={cat.id} className={styles.optionRow}>
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === cat.id}
                    onChange={() => setFilterValue('category', cat.id)}
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </fieldset>

            {/* Brand */}
            <fieldset className={styles.filterGroup}>
              <legend className={styles.groupTitle}>Brand</legend>
              {BRANDS.map((brand) => (
                <label key={brand} className={styles.optionRow}>
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                  />
                  <span>{brand}</span>
                </label>
              ))}
            </fieldset>

            {/* Price Range */}
            <fieldset className={styles.filterGroup}>
              <legend className={styles.groupTitle}>Price (₦)</legend>
              <div className={styles.priceInputs}>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Min"
                  aria-label="Minimum price in Naira"
                  value={minDraft}
                  onChange={(e) =>
                    setPriceDraft({ min: e.target.value, max: maxDraft })
                  }
                  className={styles.priceInput}
                />
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Max"
                  aria-label="Maximum price in Naira"
                  value={maxDraft}
                  onChange={(e) =>
                    setPriceDraft({ min: minDraft, max: e.target.value })
                  }
                  className={styles.priceInput}
                />
              </div>
            </fieldset>

            {/* Rating */}
            <fieldset className={styles.filterGroup}>
              <legend className={styles.groupTitle}>Rating</legend>
              {[
                { value: 0, label: 'Any rating' },
                { value: 4.5, label: '4.5 stars & up' },
                { value: 4, label: '4 stars & up' },
                { value: 3, label: '3 stars & up' },
              ].map((opt) => (
                <label key={opt.value} className={styles.optionRow}>
                  <input
                    type="radio"
                    name="rating"
                    checked={filters.minRating === opt.value}
                    onChange={() => applyFilterPatch({ rating: opt.value })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </fieldset>

            {/* Availability */}
            <fieldset className={styles.filterGroup}>
              <legend className={styles.groupTitle}>Availability</legend>
              <label className={styles.optionRow}>
                <input
                  type="checkbox"
                  checked={filters.inStockOnly}
                  onChange={(e) =>
                    applyFilterPatch({ inStock: e.target.checked })
                  }
                />
                <span>In stock only</span>
              </label>
              <label className={styles.optionRow}>
                <input
                  type="checkbox"
                  checked={filters.freeDeliveryOnly}
                  onChange={(e) =>
                    applyFilterPatch({ freeDelivery: e.target.checked })
                  }
                />
                <span>Free delivery</span>
              </label>
            </fieldset>

            <button type="submit" className={styles.applyBtn}>
              Apply filters
            </button>
          </form>
        </aside>

        {/* Main Product Column */}
        <section className={styles.content}>
          {/* Active Chips + Sort Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.chips}>
              <button
                type="button"
                className={styles.mobileFilterBtn}
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={15} />
                Filters
              </button>

              {filters.query && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => setFilterValue('q', '')}
                >
                  Search: {filters.query} <X size={13} />
                </button>
              )}

              {filters.deal === 'flash' && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => setFilterValue('deal', '')}
                >
                  Flash sales <X size={13} />
                </button>
              )}

              {activeCategoryObj && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => setFilterValue('category', 'all')}
                >
                  {activeCategoryObj.name} <X size={13} />
                </button>
              )}

              {filters.brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  className={styles.chip}
                  onClick={() => toggleBrand(brand)}
                >
                  {brand} <X size={13} />
                </button>
              ))}

              {(filters.minPrice || filters.maxPrice) && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => {
                    setPriceDraft(null)
                    applyFilterPatch({ min: '', max: '' })
                  }}
                >
                  Price: {filters.minPrice ? formatNaira(filters.minPrice) : '₦0'} –{' '}
                  {filters.maxPrice ? formatNaira(filters.maxPrice) : 'Any'}{' '}
                  <X size={13} />
                </button>
              )}

              {filters.minRating > 0 && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => applyFilterPatch({ rating: 0 })}
                >
                  {filters.minRating}★ &amp; up <X size={13} />
                </button>
              )}

              {filters.freeDeliveryOnly && (
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => applyFilterPatch({ freeDelivery: false })}
                >
                  Free delivery <X size={13} />
                </button>
              )}
            </div>

            <div className={styles.sortWrap}>
              <label htmlFor="sort-select" className={styles.sortLabel}>
                Sort by
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={(e) => setFilterValue('sort', e.target.value)}
                className={styles.sortSelect}
              >
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </div>

          {paginatedProducts.length === 0 ? (
            <EmptyState
              icon={<SearchX size={28} />}
              title="No matching products found"
              description="Try adjusting or clearing your filters to explore our full EasyBuyy catalog."
              actionLabel="Clear all filters"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className={styles.grid}>
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant="catalog"
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className={styles.pagination} aria-label="Product pages">
                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        aria-current={num === currentPage ? 'page' : undefined}
                        className={`${styles.pageBtn} ${
                          num === currentPage ? styles.pageActive : ''
                        }`}
                      >
                        {num}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
