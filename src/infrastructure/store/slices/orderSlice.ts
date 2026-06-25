import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { OrderStatus } from '@/shared/types'

interface OrderFilters {
  status: string
  from: string
  to: string
  page: number
  size: number
}

interface OrderState {
  filters: OrderFilters
}

const initialState: OrderState = {
  filters: {
    status: '',
    from: '',
    to: '',
    page: 0,
    size: 20,
  },
}

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setStatusFilter(state, action: PayloadAction<string>) {
      state.filters.status = action.payload
      state.filters.page = 0
    },
    setDateRange(state, action: PayloadAction<{ from: string; to: string }>) {
      state.filters.from = action.payload.from
      state.filters.to = action.payload.to
      state.filters.page = 0
    },
    setPage(state, action: PayloadAction<number>) {
      state.filters.page = action.payload
    },
    resetFilters(state) {
      state.filters = initialState.filters
    },
  },
})

export const { setStatusFilter, setDateRange, setPage, resetFilters } = orderSlice.actions
export default orderSlice.reducer
