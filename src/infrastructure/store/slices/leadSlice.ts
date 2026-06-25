import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface LeadFiltersState {
  status: string
  from: string
  to: string
  page: number
  size: number
}

interface LeadState {
  filters: LeadFiltersState
}

const initialState: LeadState = {
  filters: {
    status: '',
    from: '',
    to: '',
    page: 0,
    size: 20,
  },
}

const leadSlice = createSlice({
  name: 'leads',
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

export const { setStatusFilter, setDateRange, setPage, resetFilters } = leadSlice.actions
export default leadSlice.reducer
