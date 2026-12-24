import { useEffect } from 'react'
import { ArrowLeft, Code2, FileQuestion, LockKeyhole, CircleAlert, LogIn } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getStatusDetails, isDisplayableStatus } from '../api/httpStatus'

export default function ErrorPage({ status: suppliedStatus }: { status?: number }) {
  const { status: routeStatus } = useParams()
  const location = useLocation()
  const requestedStatus = suppliedStatus ?? Number(routeStatus)
  const status = isDisplayableStatus(requestedStatus) ? requestedStatus : 404
  const details = getStatusDetails(status)
  const from = (location.state as { from?: string } | null)?.from
  const previousPage = from?.startsWith('/') && !from.startsWith('//') && !from.startsWith('/error/')
    ? from
    : null
  const Icon = status === 401 || status === 403
    ? LockKeyhole
    : status === 404 ? FileQuestion : CircleAlert

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${status} · ${details.title} | ReviewLab`
    return () => { document.title = previousTitle }
  }, [status, details.title])

  return (
    <main className="error-page">
      <div className="error-brand">
        <span className="brand-mark"><Code2 size={20} /></span>
        <strong>ReviewLab</strong>
      </div>
      <section className="error-card" aria-labelledby="error-title">
        <div className="error-icon"><Icon size={23} /></div>
        <div className="error-code">Error {status}</div>
        <h1 id="error-title">{details.title}</h1>
        <p>{details.description}</p>
        <div className="error-actions">
          {status === 401 ? (
            <Link className="primary-button" to="/login" replace><LogIn size={16} /> Sign in</Link>
          ) : (
            <Link className="primary-button" to="/" replace><ArrowLeft size={16} /> Back to overview</Link>
          )}
          {previousPage && status !== 401 && (
            <Link className="secondary-button" to={previousPage} replace>Return to previous page</Link>
          )}
        </div>
      </section>
    </main>
  )
}
