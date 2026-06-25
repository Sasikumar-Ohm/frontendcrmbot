import { authService } from '@/infrastructure/http/authService'
import type { LoginRequest, AuthResponse } from '@/shared/types'

export interface LoginResult {
  auth: AuthResponse
  redirectTo: '/dashboard' | '/admin/dashboard'
}

export async function loginUseCase(credentials: LoginRequest): Promise<LoginResult> {
  const auth = await authService.login(credentials)
  const redirectTo = auth.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/dashboard'
  return { auth, redirectTo }
}
