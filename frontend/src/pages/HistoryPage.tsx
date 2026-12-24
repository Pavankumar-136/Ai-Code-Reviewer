import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, FileClock, Search } from 'lucide-react'
import { reviewApi } from '../api/client'
import { getErrorMessage } from '../api/http'
import type { PageResponse, ReviewListItem } from '../types'
import ReviewRow from '../components/ReviewRow'

export default function HistoryPage() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState('')
  const [language, setLanguage] = useState('')
  const [data, setData] = useState<PageResponse<ReviewListItem> | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  async function load() {
    setLoading(true)
    setError('')
    try {
      setData(await reviewApi.history(page, 20, language, status))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    void load()
  }, [page, status, language])
  async function remove(id: string) {
    if (
      !window.confirm(
        'Delete this review and its saved source code? This cannot be undone.'
      )
    )
      return
    try {
      await reviewApi.remove(id)
      await load()
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }
  return (
    <div className="history-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR WORKSPACE</div>
          <h1>Review history</h1>
          <p>Find and revisit your previous code reviews.</p>
        </div>
      </div>
      <div className="history-filters panel">
        <div className="filter-search">
          <Search size={16} />
          <span>Filter your reviews</span>
        </div>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setPage(0)
            setStatus(e.target.value)
          }}
        >
          <option value="">All statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PROCESSING">Processing</option>
          <option value="PENDING">Queued</option>
          <option value="FAILED">Failed</option>
        </select>
        <select
          aria-label="Filter by language"
          value={language}
          onChange={(e) => {
            setPage(0)
            setLanguage(e.target.value)
          }}
        >
          <option value="">All languages</option>
          <option value="java">Java</option>
        </select>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="panel history-list">
        {loading ? (
          <div className="loading-state">Loading reviews…</div>
        ) : data?.content.length ? (
          data.content.map((r) => (
            <ReviewRow key={r.id} review={r} onDelete={remove} />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <FileClock size={23} />
            </div>
            <h3>No matching reviews</h3>
            <p>Try changing the filters or submit a new review.</p>
          </div>
        )}
      </div>
      {data && data.totalPages > 1 && (
        <div className="pagination">
          <span>
            Page {data.page + 1} of {data.totalPages} · {data.totalElements}{' '}
            reviews
          </span>
          <div>
            <button
              className="icon-button"
              disabled={data.first}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              className="icon-button"
              disabled={data.last}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
