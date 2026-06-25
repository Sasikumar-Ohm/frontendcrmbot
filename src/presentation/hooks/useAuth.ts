import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setCredentials, setAccessToken, logout } from '@/infrastructure/store/slices/authSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { loginUseCase } from '@/application/usecases/auth/loginUseCase'
import { logoutUseCase } from '@/application/usecases/auth/logoutUseCase'
import { refreshTokenUseCase } from '@/application/usecases/auth/refreshTokenUseCase'
import { signupUseCase } from '@/application/usecases/auth/signupUseCase'
import { getErrorMessage } from '@/shared/lib/utils'
import type { LoginRequest, SignupRequest } from '@/shared/types'

export function useAuthState() {
  return useAppSelector(s => s.auth)
}

export function useLogin() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (credentials: LoginRequest) => loginUseCase(credentials),
    onSuccess: ({ auth, redirectTo }) => {
      dispatch(setCredentials(auth))
      navigate(redirectTo, { replace: true })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Login failed', message: getErrorMessage(err) })),
  })
}

export function useSignup() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: SignupRequest) => signupUseCase(data),
    onSuccess: ({ auth, redirectTo }) => {
      dispatch(setCredentials(auth))
      navigate(redirectTo, { replace: true })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Signup failed', message: getErrorMessage(err) })),
  })
}

export function useLogout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return async () => {
    await logoutUseCase()
    dispatch(logout())
    navigate('/login', { replace: true })
  }
}

export function useRefreshToken() {
  const dispatch = useAppDispatch()

  return async () => {
    const newToken = await refreshTokenUseCase()
    dispatch(setAccessToken(newToken))
  }
}
