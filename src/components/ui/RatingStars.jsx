import { Star } from 'lucide-react'
import styles from './RatingStars.module.css'

export function RatingStars({
  rating = 0,
  reviewCount,
  showFullStars = false,
  size = 14,
}) {
  const rounded = Math.round(rating)

  if (!showFullStars) {
    return (
      <div className={styles.compact} aria-label={`Rated ${rating} out of 5`}>
        <Star size={size} className={styles.filledStar} />
        <span className={styles.ratingValue}>{rating.toFixed(1)}</span>
        {typeof reviewCount === 'number' && (
          <span className={styles.count}>· ({reviewCount})</span>
        )}
      </div>
    )
  }

  return (
    <div className={styles.full} aria-label={`Rated ${rating} out of 5`}>
      <div className={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            size={size}
            className={index <= rounded ? styles.filledStar : styles.emptyStar}
          />
        ))}
      </div>
      <span className={styles.ratingValue}>{rating.toFixed(1)}</span>
      {typeof reviewCount === 'number' && (
        <span className={styles.reviewLink}>({reviewCount} reviews)</span>
      )}
    </div>
  )
}
