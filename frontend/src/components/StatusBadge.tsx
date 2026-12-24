import type { ReviewStatus } from '../types'
export default function StatusBadge({ status }: { status: ReviewStatus }) {
  const label =
    status === 'PENDING'
      ? 'Queued'
      : status === 'PROCESSING'
        ? 'In progress'
        : status[0] + status.slice(1).toLowerCase()
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      <i />
      {label}
    </span>
  )
}
