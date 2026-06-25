import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface AdminState {
  clientsPage: number
  clientsSize: number
}

const initialState: AdminState = {
  clientsPage: 0,
  clientsSize: 20,
}

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setClientsPage(state, action: PayloadAction<number>) {
      state.clientsPage = action.payload
    },
  },
})

export const { setClientsPage } = adminSlice.actions
export default adminSlice.reducer
