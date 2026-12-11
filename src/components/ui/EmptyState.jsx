import { Link } from 'react-router-dom'
import styles from './EmptyState.module.css'

export function EmptyState({ icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className={styles.wrapper}>
      {icon && <div className={styles.iconBox}>{icon}</div>}
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className={styles.cta}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button type="button" onClick={onAction} className={styles.cta}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
