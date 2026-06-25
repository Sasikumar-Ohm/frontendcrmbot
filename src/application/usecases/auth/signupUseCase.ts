import { authService } from '@/infrastructure/http/authService'
import type { SignupRequest, AuthResponse } from '@/shared/types'

export interface SignupResult {
  auth: AuthResponse
  redirectTo: '/dashboard'
}

export async function signupUseCase(data: SignupRequest): Promise<SignupResult> {
  const auth = await authService.signup(data)
  return { auth, redirectTo: '/dashboard' }
}
