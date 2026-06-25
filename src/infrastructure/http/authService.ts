import { apiClient } from '@/shared/lib/axios'
import type { AuthResponse, LoginRequest, RefreshResponse, SignupRequest } from '@/shared/types'

export const authService = {
  login: (data: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', data).then(r => r.data),

  signup: (data: SignupRequest) =>
    apiClient.post<AuthResponse>('/auth/signup', data).then(r => r.data),

  refresh: (refreshToken: string) =>
    apiClient.post<RefreshResponse>('/auth/refresh', { refreshToken }).then(r => r.data),

  logout: (refreshToken: string) =>
    apiClient.post('/auth/logout', { refreshToken }),
}
