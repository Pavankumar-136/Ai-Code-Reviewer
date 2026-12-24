import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FileCode2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { reviewApi } from '../api/client'
import { getErrorMessage } from '../api/http'
import type { Review } from '../types'
import SeverityBadge from '../components/SeverityBadge'
import StatusBadge from '../components/StatusBadge'

export default function ReviewDetailPage() {
  const { id = '' } = useParams()
  const [review, setReview] = useState<Review | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    let timer: number | undefined
    const load = async () => {
      try {
        const next = await reviewApi.get(id)
        if (!active) return
        setReview(next)
        setError('')
        if (next.status === 'PENDING' || next.status === 'PROCESSING')
          timer = window.setTimeout(load, 1400)
      } catch (e) {
        if (active) setError(getErrorMessage(e))
      }
    }
    void load()
    return () => {
      active = false
      if (timer) window.clearTimeout(timer)
    }
  }, [id])
  if (error)
    return (
      <div className="page-error">
        <div className="back-link">
          <Link to="/history">
            <ArrowLeft size={15} />
            Review history
          </Link>
        </div>
        <div className="form-error">{error}</div>
      </div>
    )
  if (!review) return <div className="loading-state">Loading review…</div>
  const counts = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'].map(
    (severity) => ({
      severity,
      count:
        review.findings?.filter((f) => f.severity === severity).length || 0,
    })
  )
  const done = review.status === 'COMPLETED'
  const failed = review.status === 'FAILED'
  return (
    <div className="detail-page">
      <div className="back-link">
        <Link to="/history">
          <ArrowLeft size={15} />
          Back to history
        </Link>
      </div>
      <div className="page-heading detail-heading">
        <div>
          <div className="eyebrow">CODE REVIEW RESULT</div>
          <h1>{review.title}</h1>
          <p>
            <span className="detail-language">
              {review.language.toUpperCase()}
            </span>
            <span>·</span>
            {review.reviewFocus.toLowerCase()} focus<span>·</span>
            {new Date(review.createdAt).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={review.status} />
      </div>
      {!done && !failed && (
        <div className="processing-panel panel">
          <div className="processing-orb">
            <RefreshCw className="spin" size={22} />
          </div>
          <div>
            <h3>
              {review.status === 'PENDING'
                ? 'Your review is queued'
                : 'Review in progress'}
            </h3>
            <p>
              We are checking the submitted code and preparing structured
              findings. This page will update automatically.
            </p>
          </div>
        </div>
      )}
      {failed && (
        <div className="failure-panel">
          <CircleAlert size={20} />
          <div>
            <b>Review could not be completed</b>
            <p>
              {review.errorMessage ||
                'The review failed. Please submit it again.'}
            </p>
            <small>{review.errorCode}</small>
          </div>
        </div>
      )}
      {done && (
        <>
          <div className="result-summary panel">
            <div className="summary-icon">
              <Sparkles size={19} />
            </div>
            <div className="summary-copy">
              <div className="summary-eyebrow">REVIEW SUMMARY</div>
              <p>{review.summary || 'Review completed.'}</p>
              <div className="summary-meta">
                <span>
                  <CheckCircle2 size={13} />
                  Analysis completed
                </span>
                {review.provider && <span>Provider: {review.provider}</span>}
              </div>
            </div>
          </div>
          <div className="finding-stats">
            {counts.map((item) => (
              <div
                className={`finding-stat ${item.severity.toLowerCase()}`}
                key={item.severity}
              >
                <span>{item.severity}</span>
                <b>{item.count}</b>
              </div>
            ))}
          </div>
          <div className="section-heading detail-section-heading">
            <div>
              <h2>Findings</h2>
              <p>
                {review.findings.length} potential issue(s) and suggestions.
              </p>
            </div>
          </div>
          {review.findings.length ? (
            <div className="findings-list">
              {review.findings.map((f) => (
                <article className="finding-card panel" key={f.id}>
                  <div className="finding-card-top">
                    <div className="finding-category">
                      {f.category.replaceAll('_', ' ')}
                    </div>
                    <SeverityBadge severity={f.severity} />
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                  {f.suggestedFix && (
                    <div className="suggested-fix">
                      <b>Suggested improvement</b>
                      <p>{f.suggestedFix}</p>
                    </div>
                  )}
                  <div className="finding-footer">
                    {f.startLine ? (
                      <span>
                        <FileCode2 size={13} />
                        Line {f.startLine}
                        {f.endLine && f.endLine !== f.startLine
                          ? `–${f.endLine}`
                          : ''}
                      </span>
                    ) : (
                      <span>
                        <Clock3 size={13} />
                        No reliable line reference
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-findings panel">
              <CheckCircle2 size={23} />
              <h3>No findings returned</h3>
              <p>
                No issues were identified by the configured checks. This does
                not guarantee that the code is defect-free.
              </p>
            </div>
          )}
        </>
      )}
      <div className="section-heading source-heading">
        <div>
          <h2>Submitted source</h2>
          <p>The exact code supplied for this review.</p>
        </div>
      </div>
      <div className="source-panel panel">
        <div className="source-toolbar">
          <span>
            <div className="java-file-icon">J</div>SubmittedCode.java
          </span>
          <small>Read only</small>
        </div>
        <Editor
          height="360px"
          language="java"
          theme="vs-dark"
          value={review.sourceCode}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 22,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            domReadOnly: true,
            padding: { top: 14 },
          }}
        />
      </div>
      <div className="disclaimer-line">
        <ShieldCheck size={14} />
        AI-generated findings are advisory, not a formal security audit. Verify
        suggestions before applying them.
      </div>
    </div>
  )
}
