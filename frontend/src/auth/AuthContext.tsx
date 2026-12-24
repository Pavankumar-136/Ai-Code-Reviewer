import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from '../api/client'
import { setAccessToken } from '../api/http'
import type { User } from '../types'

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  updateUser: (user: User) => void
  logout: () => Promise<void>
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      setAccessToken(null)
    }
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true
    authApi
      .refresh()
      .then((result) => {
        if (active) setUser(result.user)
      })
      .catch(() => {
        if (active) {
          setAccessToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    const onExpired = () => {
      setAccessToken(null)
      setUser(null)
    }
    window.addEventListener('auth:expired', onExpired)
    return () => {
      active = false
      window.removeEventListener('auth:expired', onExpired)
    }
  }, [])

  const updateUser = useCallback((nextUser: User) => setUser(nextUser), [])
  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password)
    setUser(result.user)
  }, [])
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await authApi.register(name, email, password)
      setUser(result.user)
    },
    []
  )
  const value = useMemo(
    () => ({ user, loading, login, register, updateUser, logout }),
    [user, loading, login, register, updateUser, logout]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
