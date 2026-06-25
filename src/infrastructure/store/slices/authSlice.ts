import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthResponse } from '@/shared/types'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  userId: string | null
  tenantId: string | null
  email: string | null
  role: 'CLIENT' | 'SUPER_ADMIN' | null
  isAuthenticated: boolean
}

function loadAuth(): AuthState {
  try {
    const raw = localStorage.getItem('auth')
    if (raw) return JSON.parse(raw) as AuthState
  } catch { /* ignore */ }
  return {
    accessToken: null,
    refreshToken: localStorage.getItem('refreshToken') ?? null,
    userId: null,
    tenantId: null,
    email: null,
    role: null,
    isAuthenticated: false,
  }
}

const initialState: AuthState = loadAuth()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthResponse>) {
      const { accessToken, refreshToken, userId, tenantId, email, role } = action.payload
      state.accessToken = accessToken
      state.refreshToken = refreshToken
      state.userId = userId
      state.tenantId = tenantId
      state.email = email
      state.role = role
      state.isAuthenticated = true
      localStorage.setItem('refreshToken', refreshToken)
      localStorage.setItem('auth', JSON.stringify({ ...state }))
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
      localStorage.setItem('auth', JSON.stringify({ ...state }))
    },
    logout(state) {
      state.accessToken = null
      state.refreshToken = null
      state.userId = null
      state.tenantId = null
      state.email = null
      state.role = null
      state.isAuthenticated = false
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('auth')
    },
  },
})

export const { setCredentials, setAccessToken, logout } = authSlice.actions
export default authSlice.reducer
