import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
}

interface UiState {
  toasts: Toast[]
  sidebarCollapsed: boolean
  pendingOrdersCount: number
  upgradeModal: { open: boolean; message: string }
}

const initialState: UiState = {
  toasts: [],
  sidebarCollapsed: false,
  pendingOrdersCount: 0,
  upgradeModal: { open: false, message: '' },
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    addToast(state, action: PayloadAction<Omit<Toast, 'id'>>) {
      state.toasts.push({ ...action.payload, id: Date.now().toString() })
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload
    },
    setPendingOrdersCount(state, action: PayloadAction<number>) {
      state.pendingOrdersCount = action.payload
    },
    incrementPendingOrders(state) {
      state.pendingOrdersCount += 1
    },
    showUpgradeModal(state, action: PayloadAction<string>) {
      state.upgradeModal = { open: true, message: action.payload }
    },
    hideUpgradeModal(state) {
      state.upgradeModal.open = false
    },
  },
})

export const {
  addToast, removeToast, toggleSidebar, setSidebarCollapsed,
  setPendingOrdersCount, incrementPendingOrders,
  showUpgradeModal, hideUpgradeModal,
} = uiSlice.actions
export default uiSlice.reducer
