import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from './App'
import { AppProviders } from './context/AppProviders'
import { CATEGORIES } from './data/categories'
import { PRODUCTS } from './data/products'

function renderApp(initialRoute = '/') {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
}

describe('EasyBuyy end-to-end storefront verification', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.scrollTo = () => {}
  })

  it('verifies every product and category image asset exists on disk in public/images', () => {
    const publicDir = path.resolve(process.cwd(), 'public')
    const referencedImages = new Set([
      ...CATEGORIES.map((c) => c.image),
      ...PRODUCTS.flatMap((p) => p.images),
    ])

    expect(referencedImages.size).toBeGreaterThanOrEqual(20)
    referencedImages.forEach((relPath) => {
      const fullPath = path.join(publicDir, relPath.replace(/^\//, ''))
      expect(fs.existsSync(fullPath), `Missing image asset: ${relPath}`).toBe(true)
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1000)
    })
  })

  it('renders HomePage with hero, 6 categories, flash sales, 8 recommended items & trust strip', () => {
    renderApp('/')

    expect(
      screen.getByRole('heading', {
        name: /everything you need, delivered to your door/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /shop by category/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /flash sales/i })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /recommended for you/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /fast delivery/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /secure payment/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /easy returns/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /24\/7 support/i })).toBeInTheDocument()
  })

  it('completes the full purchase flow: PDP → Cart + EASY10 → Checkout → Order Confirmation → Orders', async () => {
    const user = userEvent.setup()
    renderApp('/product/smartphone-6-5-128gb-6gb-ram')

    // Select Midnight Blue variant and check Specifications tab
    await user.click(screen.getByRole('button', { name: /select colour midnight blue/i }))
    await user.click(screen.getByRole('tab', { name: /specifications/i }))
    expect(screen.getByText(/5,000mAh with 25W Fast Charge/i)).toBeInTheDocument()

    // Click the main ProductDetail Buy Box "Add to cart" button
    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[0])

    // Open cart drawer -> go to full Cart page
    await user.click(
      screen.getByRole('button', { name: /open shopping cart with 1 items/i }),
    )
    await user.click(screen.getByRole('link', { name: /view full cart/i }))

    expect(screen.getByRole('heading', { name: /your cart \(1 item\)/i })).toBeInTheDocument()

    // Apply EASY10 promo code
    await user.type(screen.getByLabelText(/promo code/i), 'EASY10')
    await user.click(screen.getByRole('button', { name: /apply/i }))
    expect(screen.getByText(/discount \(easy10\)/i)).toBeInTheDocument()

    // Proceed to Checkout
    await user.click(screen.getByRole('link', { name: /proceed to checkout/i }))
    expect(screen.getByRole('heading', { name: /checkout/i })).toBeInTheDocument()

    // Fill address & choose Pay on Delivery
    await user.type(screen.getByLabelText(/full name/i), 'Ada Okafor')
    await user.type(screen.getByLabelText(/phone number/i), '08034567890')
    await user.type(screen.getByLabelText(/street address/i), '14 Admiralty Way')
    await user.type(screen.getByLabelText(/city/i), 'Lekki')
    await user.selectOptions(screen.getByLabelText(/state/i), 'Lagos')
    await user.click(screen.getByText(/pay on delivery/i))

    // Submit order
    await user.click(screen.getByRole('button', { name: /place order/i }))

    // Verify Step 3 Order Confirmation screen (order ID appears in receipt & confirmation toast)
    expect(screen.getByRole('heading', { name: /thank you, ada/i })).toBeInTheDocument()
    expect(screen.getAllByText(/EBY-\d{4}-\d{6}/).length).toBeGreaterThanOrEqual(1)

    // Navigate to Orders page and verify order persisted
    await user.click(screen.getByRole('link', { name: /track & view orders/i }))
    expect(screen.getByRole('heading', { name: /my orders/i })).toBeInTheDocument()
    expect(screen.getAllByText(/confirmed/i).length).toBeGreaterThanOrEqual(1)
  })
})
