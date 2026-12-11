import { Outlet } from 'react-router-dom'
import { ToastContainer } from '../ui/ToastContainer'
import { FunnelHeader } from './FunnelHeader'

export function FunnelLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <FunnelHeader />
      <main style={{ flex: 1, paddingBottom: 64 }}>
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  )
}
