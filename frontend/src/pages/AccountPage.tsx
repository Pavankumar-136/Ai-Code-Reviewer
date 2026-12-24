import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { userApi } from '../api/client'
import { getErrorMessage } from '../api/http'

export default function AccountPage() {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function updateProfile(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const updated = await userApi.update(name)
      updateUser(updated)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  async function updatePassword(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    if (next !== confirm) {
      setError('New passwords do not match.')
      setBusy(false)
      return
    }
    try {
      await userApi.changePassword(current, next)
      setCurrent('')
      setNext('')
      setConfirm('')
      await logout()
      navigate('/login')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="account-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">PERSONAL SETTINGS</div>
          <h1>Account</h1>
          <p>Manage your profile and sign-in security.</p>
        </div>
      </div>
      {message && <div className="success-message">{message}</div>}
      {error && <div className="form-error">{error}</div>}
      <section className="settings-card panel">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <UserRound size={18} />
          </div>
          <div>
            <h2>Profile details</h2>
            <p>Your identity in the ReviewLab workspace.</p>
          </div>
        </div>
        <form onSubmit={updateProfile} className="settings-form">
          <label>
            Display name
            <input
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email address
            <input value={user?.email || ''} readOnly disabled />
          </label>
          <button className="secondary-button" disabled={busy}>
            <Save size={15} />
            Save profile
          </button>
        </form>
      </section>
      <section className="settings-card panel">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <KeyRound size={18} />
          </div>
          <div>
            <h2>Change password</h2>
            <p>
              Use at least 10 characters. Existing sessions will be revoked.
            </p>
          </div>
        </div>
        <form onSubmit={updatePassword} className="settings-form">
          <label>
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={72}
              required
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          <button className="primary-button" disabled={busy}>
            Update password <KeyRound size={15} />
          </button>
        </form>
      </section>
      <div className="account-security-note">
        <ShieldCheck size={17} />
        <div>
          <b>Account protection</b>
          <p>
            Passwords are stored as BCrypt hashes. Refresh tokens are stored as
            SHA-256 hashes and rotated when refreshed.
          </p>
        </div>
      </div>
    </div>
  )
}
