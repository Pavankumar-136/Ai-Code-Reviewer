import { useMemo, useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { reviewApi } from '../api/client'
import { getErrorMessage } from '../api/http'
import type { ReviewFocus } from '../types'

const starter = `import java.util.*;

public class Example {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Ada", "Grace", "Linus");
        for (String name : names) {
            System.out.println(name);
        }
    }
}`
export default function NewReviewPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('Java code review')
  const [focus, setFocus] = useState<ReviewFocus>('GENERAL')
  const [code, setCode] = useState(starter)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lineCount = useMemo(() => code.split('\n').length, [code])
  async function submit() {
    setError('')
    if (!consent) {
      setError(
        'Please acknowledge the external AI processing notice before submitting.'
      )
      return
    }
    if (!code.trim()) {
      setError('Paste Java source code before submitting.')
      return
    }
    setBusy(true)
    try {
      const review = await reviewApi.create({
        title,
        language: 'java',
        reviewFocus: focus,
        sourceCode: code,
      })
      navigate(`/reviews/${review.id}`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="new-review-page">
      <div className="back-link">
        <Link to="/">
          <ArrowLeft size={15} />
          Back to overview
        </Link>
      </div>
      <div className="page-heading new-review-heading">
        <div>
          <div className="eyebrow">NEW ANALYSIS</div>
          <h1>Review your code</h1>
          <p>
            Choose your review focus and paste the Java source you want to
            inspect.
          </p>
        </div>
        <div className="language-pill">
          <span>J</span>Java enabled
        </div>
      </div>
      <div className="review-config panel">
        <div className="config-field title-field">
          <label htmlFor="review-title">Review title</label>
          <input
            id="review-title"
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Payment service validation"
          />
        </div>
        <div className="config-field focus-field">
          <label htmlFor="review-focus">Review focus</label>
          <select
            id="review-focus"
            value={focus}
            onChange={(e) => setFocus(e.target.value as ReviewFocus)}
          >
            <option value="GENERAL">General review</option>
            <option value="SECURITY">Security</option>
            <option value="PERFORMANCE">Performance</option>
            <option value="READABILITY">Readability</option>
            <option value="CORRECTNESS">Correctness</option>
          </select>
        </div>
      </div>
      <div className="editor-panel panel">
        <div className="editor-toolbar">
          <div className="editor-file">
            <div className="java-file-icon">J</div>
            <div>
              <b>Source code</b>
              <span>Java · {lineCount} lines</span>
            </div>
          </div>
          <div className="editor-limit">
            {code.length.toLocaleString()} / 20,000 characters
          </div>
        </div>
        <div className="monaco-wrap">
          <Editor
            height="440px"
            language="java"
            theme="vs-dark"
            value={code}
            onChange={(value) => setCode(value ?? '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineHeight: 23,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: 'on',
              padding: { top: 18 },
              renderLineHighlight: 'line',
              quickSuggestions: false,
            }}
          />
        </div>
        <div className="editor-footer">
          <span>
            <Code2 size={14} />
            Java source only in this release
          </span>
          <span>{lineCount} lines</span>
        </div>
      </div>
      <div className="privacy-notice">
        <div className="notice-icon">
          <ShieldAlert size={18} />
        </div>
        <div>
          <b>Before you submit</b>
          <p>
            Your code will be sent to the configured AI provider for analysis.
            Do not submit passwords, API keys, private keys, personal data, or
            code you are not authorised to share. The server does not execute
            submitted code.
          </p>
          <label className="consent-label">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            I understand that my source code may be transmitted to an external
            AI provider.
          </label>
        </div>
      </div>
      {error && <div className="form-error review-error">{error}</div>}
      <div className="submit-row">
        <div className="submit-note">
          <Info size={15} />
          Findings are advisory and should be verified.
        </div>
        <button
          className="primary-button"
          disabled={busy || code.length > 20000 || !title.trim()}
          onClick={submit}
        >
          {busy ? (
            <>
              <span className="button-spinner" />
              Submitting…
            </>
          ) : (
            <>
              Run code review <Sparkles size={16} />
              <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
