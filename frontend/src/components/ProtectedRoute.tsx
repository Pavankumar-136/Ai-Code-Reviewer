import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LoaderCircle } from 'lucide-react'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading)
    return (
      <div className="center-screen">
        <LoaderCircle className="spin" size={28} />
        <span>Restoring your session…</span>
      </div>
    )
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
