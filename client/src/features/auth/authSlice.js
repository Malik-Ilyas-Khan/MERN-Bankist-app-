
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { addNotification } from '../notifications/notificationSlice';

// REGISTER
export const registerUser = createAsyncThunk(
  'auth/register',
  async (formData, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', formData);

      dispatch(
        addNotification({
          type: 'success',
          message: `Welcome, ${data.user.name}! Account #${data.user.accountNumber} created.`,
        })
      );

      return data.user;
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Registration failed.';

      dispatch(addNotification({ type: 'error', message: msg }));

      return rejectWithValue(msg);
    }
  }
);

// LOGIN
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', {
        email,
        password,
      });

      dispatch(
        addNotification({
          type: 'success',
          message: `Welcome back, ${data.user.name}!`,
        })
      );

      return data.user;
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Invalid credentials.';

      dispatch(addNotification({ type: 'error', message: msg }));

      return rejectWithValue(msg);
    }
  }
);

// CHECK CURRENT LOGIN SESSION
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me');
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Unauthenticated'
      );
    }
  }
);

// LOGOUT
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await api.post('/auth/logout');

      dispatch(
        addNotification({
          type: 'info',
          message: 'You have been logged out.',
        })
      );

      return true;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Logout failed.'
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',

  initialState: {
    user: null,
    isAuthenticated: false,
    authChecked: false,
    loading: false,
    error: null,
  },

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    syncUserBalance: (state, action) => {
      if (state.user) {
        state.user.balance = action.payload;
      }
    },
  },

  extraReducers: (builder) => {
    builder

      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // SESSION CHECK
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.authChecked = true;
      })

      .addCase(fetchCurrentUser.rejected, (state) => {
        // No active session is a normal unauthenticated state.
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
      })

      // LOGOUT
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
      })

      .addCase(logoutUser.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearAuthError,
  syncUserBalance,
} = authSlice.actions;

export default authSlice.reducer;
