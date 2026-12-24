import { useEffect, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCode2,
  Plus,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { reviewApi } from '../api/client'
import { getErrorMessage } from '../api/http'
import type { Dashboard } from '../types'
import ReviewRow from '../components/ReviewRow'

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    reviewApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  const stats = [
    { label: 'Total reviews', value: data?.totalReviews, Icon: FileCode2 },
    { label: 'Completed', value: data?.completedReviews, Icon: CheckCircle2 },
    { label: 'In progress', value: data?.processingReviews, Icon: Clock3 },
    { label: 'Failed', value: data?.failedReviews, Icon: XCircle },
  ]

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Overview</h1>
          <p>Your recent reviews and activity.</p>
        </div>
        <Link className="primary-button" to="/reviews/new">
          <Plus size={17} /> New review
        </Link>
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <section aria-label="Review activity">
        <div className="section-heading">
          <h2>Review activity</h2>
        </div>
        <div className="stats-grid">
          {stats.map(({ label, value, Icon }) => (
            <div className="stat-card" key={label}>
              <div className="stat-label">
                <Icon size={17} /> {label}
              </div>
              <div className="stat-value">{value ?? '—'}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-heading recent-heading">
          <h2>Recent reviews</h2>
          <Link className="subtle-link" to="/history">
            View history <ArrowRight size={15} />
          </Link>
        </div>
        <div className="panel review-list">
          {!data && !error ? (
            <div className="loading-state">Loading reviews…</div>
          ) : data?.recentReviews.length ? (
            data.recentReviews.map((review) => (
              <ReviewRow key={review.id} review={review} />
            ))
          ) : (
            <div className="empty-state">
              <h3>No reviews yet</h3>
              <p>Submit a Java file to start your first review.</p>
              <Link className="secondary-button" to="/reviews/new">
                Create a review <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
