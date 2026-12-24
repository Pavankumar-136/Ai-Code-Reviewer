import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'
import HttpErrorListener from './components/HttpErrorListener'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import NewReviewPage from './pages/NewReviewPage'
import HistoryPage from './pages/HistoryPage'
import ReviewDetailPage from './pages/ReviewDetailPage'
import AccountPage from './pages/AccountPage'
import ErrorPage from './pages/ErrorPage'

export default function App() {
  return (
    <>
      <HttpErrorListener />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/error/:status" element={<ErrorPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="reviews/new" element={<NewReviewPage />} />
            <Route path="reviews/:id" element={<ReviewDetailPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="account" element={<AccountPage />} />
          </Route>
        </Route>
        <Route path="*" element={<ErrorPage status={404} />} />
      </Routes>
    </>
  )
}
