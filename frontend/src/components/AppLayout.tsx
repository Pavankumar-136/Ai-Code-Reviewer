import {
  Activity,
  Code2,
  FileClock,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings2,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const pageName =
    pathname === '/'
      ? 'Overview'
      : pathname === '/reviews/new'
        ? 'New review'
        : pathname === '/account'
          ? 'Account'
          : pathname === '/history'
            ? 'Review history'
            : 'Review details'

  async function signOut() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Code2 size={20} />
          </div>
          <div>
            <strong>ReviewLab</strong>
            <span>Code reviews</span>
          </div>
        </div>

        <div className="workspace-label">Workspace</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          <NavLink to="/" end>
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/reviews/new">
            <Plus size={18} />
            <span>New review</span>
          </NavLink>
          <NavLink to="/history">
            <FileClock size={18} />
            <span>Review history</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/account" className="profile-link">
            <div className="avatar">
              {user?.name?.slice(0, 1).toUpperCase() || 'U'}
            </div>
            <div className="profile-meta">
              <b>{user?.name}</b>
              <span>{user?.email}</span>
            </div>
            <Settings2 size={16} />
          </NavLink>
          <button className="logout-button" onClick={signOut}>
            <LogOut size={16} /> <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <Activity size={16} />
            <span>Workspace</span>
            <span>/</span>
            <b>{pageName}</b>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
