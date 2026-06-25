import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface ProductState {
  filters: {
    category: string
    page: number
    size: number
  }
}

const initialState: ProductState = {
  filters: {
    category: '',
    page: 0,
    size: 12,
  },
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCategoryFilter(state, action: PayloadAction<string>) {
      state.filters.category = action.payload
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

export const { setCategoryFilter, setPage, resetFilters } = productSlice.actions
export default productSlice.reducer
