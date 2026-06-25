import { authService } from '@/infrastructure/http/authService'

export async function refreshTokenUseCase(): Promise<string> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) throw new Error('No refresh token available')
  const { accessToken } = await authService.refresh(refreshToken)
  return accessToken
}
