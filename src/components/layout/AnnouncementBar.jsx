import { Tag, Truck } from 'lucide-react'
import { FREE_DELIVERY_THRESHOLD } from '../../data/promos'
import { formatNaira } from '../../utils/formatters'
import styles from './AnnouncementBar.module.css'

export function AnnouncementBar() {
  return (
    <div className={styles.bar}>
      <div className={`container ${styles.inner}`}>
        <span className={styles.item}>
          <Truck size={14} />
          Free delivery on orders above {formatNaira(FREE_DELIVERY_THRESHOLD)} · Pay on delivery available
        </span>
        <span className={styles.promoPill}>
          <Tag size={12} />
          Code <strong>EASY10</strong> for 10% off
        </span>
      </div>
    </div>
  )
}
