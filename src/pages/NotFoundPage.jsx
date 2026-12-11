import { Compass } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import styles from './AccountPages.module.css'

export function NotFoundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <EmptyState
        icon={<Compass size={28} />}
        title="Page not found"
        description="We couldn't find the EasyBuyy page you were looking for. Head back to explore our latest deals."
        actionLabel="Back to home"
        actionTo="/"
      />
    </div>
  )
}
