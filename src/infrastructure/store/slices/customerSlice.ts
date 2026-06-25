import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface CustomerState {
  page: number
  size: number
}

const initialState: CustomerState = {
  page: 0,
  size: 20,
}

const customerSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
  },
})

export const { setPage } = customerSlice.actions
export default customerSlice.reducer
