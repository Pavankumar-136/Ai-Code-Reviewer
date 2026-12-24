export type User = {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}
export type ReviewStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
export type ReviewFocus =
  'GENERAL' | 'SECURITY' | 'PERFORMANCE' | 'READABILITY' | 'CORRECTNESS'
export type Finding = {
  id: string
  category: string
  severity: string
  title: string
  description: string
  suggestedFix: string
  startLine: number | null
  endLine: number | null
}
export type Review = {
  id: string
  title: string
  language: string
  reviewFocus: ReviewFocus
  status: ReviewStatus
  summary?: string
  score?: number | null
  provider?: string
  sourceCode: string
  errorCode?: string
  errorMessage?: string
  findings: Finding[]
  createdAt: string
  updatedAt: string
  completedAt?: string
}
export type ReviewListItem = {
  id: string
  title: string
  language: string
  reviewFocus: ReviewFocus
  status: ReviewStatus
  summary?: string
  score?: number | null
  provider?: string
  findingCount: number
  errorMessage?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
}
export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}
export type Dashboard = {
  totalReviews: number
  completedReviews: number
  failedReviews: number
  processingReviews: number
  recentReviews: ReviewListItem[]
}
