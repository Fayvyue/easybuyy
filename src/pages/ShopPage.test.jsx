import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../App'
import { AppProviders } from '../context/AppProviders'

function renderAt(initialRoute) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
}

describe('ShopPage integration', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.scrollTo = () => {}
  })

  it('renders products, filters by brand, and updates the navbar cart count', async () => {
    const user = userEvent.setup()
    renderAt('/shop')

    expect(screen.getByRole('heading', { name: /all products/i })).toBeInTheDocument()
    expect(screen.getByText(/showing 1–8 of 24 products/i)).toBeInTheDocument()

    // Filter by SoundCore brand
    await user.click(screen.getByLabelText('SoundCore'))
    expect(screen.getByText(/showing 1–3 of 3 products/i)).toBeInTheDocument()

    // Add first filtered item to cart
    const addButtons = screen.getAllByRole('button', { name: /add to cart/i })
    await user.click(addButtons[0])

    expect(
      screen.getByRole('button', { name: /open shopping cart with 1 items/i }),
    ).toBeInTheDocument()
  })
})
