import { Outlet } from 'react-router-dom'
import { CartDrawer } from '../cart/CartDrawer'
import { ToastContainer } from '../ui/ToastContainer'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function StoreLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <ToastContainer />
    </div>
  )
}
