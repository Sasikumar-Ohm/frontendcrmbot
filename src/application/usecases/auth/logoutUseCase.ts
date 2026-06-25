import { authService } from '@/infrastructure/http/authService'

export async function logoutUseCase(): Promise<void> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (refreshToken) {
    try {
      await authService.logout(refreshToken)
    } catch {
      // best-effort — clear local state regardless
    }
  }
}
