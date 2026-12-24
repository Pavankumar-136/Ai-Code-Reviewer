import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { api } from '../api/http'
import { isDisplayableStatus } from '../api/httpStatus'

export default function HttpErrorListener() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      response => response,
      error => {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status
          const isRefreshRequest = error.config?.url?.includes('/auth/refresh')
          if (status && isDisplayableStatus(status) && !isRefreshRequest && !location.pathname.startsWith('/error/')) {
            const from = location.pathname + location.search + location.hash
            navigate('/error/' + status, { state: { from }, replace: true })
          }
        }
        return Promise.reject(error)
      }
    )
    return () => api.interceptors.response.eject(interceptor)
  }, [location, navigate])

  return null
}
