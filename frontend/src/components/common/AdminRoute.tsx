import type { ReactElement } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'

export function AdminRoute({ children }: { children: ReactElement }) {
  const { token, user } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
