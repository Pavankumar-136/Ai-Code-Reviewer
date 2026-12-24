import { ArrowUpRight, Clock3, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReviewListItem } from '../types'
import StatusBadge from './StatusBadge'

export default function ReviewRow({
  review,
  onDelete,
}: {
  review: ReviewListItem
  onDelete?: (id: string) => void
}) {
  const date = new Date(review.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return (
    <div className="review-row">
      <div className="review-file-icon">
        <span>{review.language.toUpperCase().slice(0, 2)}</span>
      </div>
      <div className="review-row-main">
        <Link to={`/reviews/${review.id}`} className="review-title">
          {review.title}
          <ArrowUpRight size={14} />
        </Link>
        <div className="review-subline">
          <span>{review.language}</span>
          <span>·</span>
          <span>{review.reviewFocus.toLowerCase()}</span>
          <span>·</span>
          <span>
            <Clock3 size={12} />
            {date}
          </span>
        </div>
      </div>
      <div className="review-row-end">
        <StatusBadge status={review.status} />
        {onDelete && (
          <button
            className="icon-button delete-button"
            title="Delete review"
            onClick={() => onDelete(review.id)}
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
