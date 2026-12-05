import type { ReactElement } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useGetMeQuery } from '@/store/api/authApi'
import { useAppSelector } from '@/store/hooks'

export function AdminRoute({ children }: { children: ReactElement }) {
  const { token, user } = useAppSelector((state) => state.auth)
  const location = useLocation()
  const { data: verifiedUser, isLoading, isError } = useGetMeQuery(undefined, {
    skip: !token,
  })

  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (isLoading) {
    return null
  }

  if (isError || user.role !== 'admin' || verifiedUser?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
