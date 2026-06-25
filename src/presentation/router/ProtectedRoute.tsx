import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setAccessToken, logout } from '@/infrastructure/store/slices/authSlice'
import { refreshTokenUseCase } from '@/application/usecases/auth/refreshTokenUseCase'

interface ProtectedRouteProps {
  requiredRole: 'CLIENT' | 'SUPER_ADMIN'
  children: React.ReactNode
}

export function ProtectedRoute({ requiredRole, children }: ProtectedRouteProps) {
  const { isAuthenticated, role, accessToken } = useAppSelector(s => s.auth)
  const dispatch = useAppDispatch()
  const [checking, setChecking] = useState(!accessToken && isAuthenticated)

  useEffect(() => {
    if (!isAuthenticated || accessToken) return

    // Session restored from localStorage but access token is missing — refresh silently
    refreshTokenUseCase()
      .then(token => dispatch(setAccessToken(token)))
      .catch(() => dispatch(logout()))
      .finally(() => setChecking(false))
  }, [])

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role !== requiredRole) return <Navigate to="/login" replace />
  if (checking) return null  // brief silent check, avoids flash to /login

  return <>{children}</>
}
