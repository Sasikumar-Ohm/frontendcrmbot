import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import uiReducer from './slices/uiSlice'
import orderReducer from './slices/orderSlice'
import productReducer from './slices/productSlice'
import customerReducer from './slices/customerSlice'
import adminReducer from './slices/adminSlice'
import leadReducer from './slices/leadSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    orders: orderReducer,
    products: productReducer,
    customers: customerReducer,
    admin: adminReducer,
    leads: leadReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
