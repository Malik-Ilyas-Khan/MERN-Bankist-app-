import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import bankingReducer from '../features/banking/bankingSlice';
import notificationReducer from '../features/notifications/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    banking: bankingReducer,
    notifications: notificationReducer,

  },
});