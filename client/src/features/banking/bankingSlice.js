
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import api from '../../services/api';

import {
  fetchCurrentUser,
  logoutUser,
  registerUser,
  syncUserBalance,
} from '../auth/authSlice';

import { addNotification } from '../notifications/notificationSlice';

// Verify recipient using the unique 12-digit account number.
export const verifyTransferRecipient = createAsyncThunk(
  'banking/verifyRecipient',
  async (accountNumber, { rejectWithValue }) => {
    try {
      const { data } = await api.post(
        '/transactions/verify-recipient',
        { accountNumber }
      );

      return data;
    } catch (err) {
      return rejectWithValue({
        code: err.response?.data?.code,
        message:
          err.response?.data?.message ||
          'Unable to verify recipient account.',
      });
    }
  }
);

// Execute the actual transfer.
export const executeMoneyTransfer = createAsyncThunk(
  'banking/executeTransfer',
  async (
    {
      recipientAccountNumber,
      amount,
      pin,
      idempotencyKey,
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const { data } = await api.post('/transactions/transfer', {
        recipientAccountNumber,
        amount: Number(amount),
        pin,
        idempotencyKey,
      });

      // Update sender balance in authentication state.
      dispatch(syncUserBalance(data.balance));

      dispatch(
        addNotification({
          type: 'success',
          message: `${data.message} (Ref: ${data.referenceNumber})`,
        })
      );

      return data;
    } catch (err) {
      const message =
        err.response?.data?.message || 'Transfer failed.';

      dispatch(
        addNotification({
          type: 'error',
          message,
        })
      );

      return rejectWithValue({
        code: err.response?.data?.code,
        message,
      });
    }
  }
);

const initialState = {
  balance: 0,
  movements: [],
  interestRate: 1.2,
  sortAsc: false,
  loading: false,

  transferLoading: false,
  verifyingRecipient: false,
  verifiedRecipient: null,
  recipientError: null,
  transferError: null,
  lastTransferReceipt: null,
};

const bankingSlice = createSlice({
  name: 'banking',
  initialState,

  reducers: {
    toggleSort: (state) => {
      state.sortAsc = !state.sortAsc;
    },

    resetTransferState: (state) => {
      state.verifyingRecipient = false;
      state.verifiedRecipient = null;
      state.recipientError = null;
      state.transferError = null;
      state.lastTransferReceipt = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Load current user.
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;

        state.balance = action.payload.user.balance ?? 0;

        state.interestRate =
          action.payload.user.interestRate ?? 1.2;

        state.movements = action.payload.transactions || [];
      })

      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
      })

      // Registration balance.
      .addCase(registerUser.fulfilled, (state, action) => {
        const registeredUser =
          action.payload.user || action.payload;

        state.balance = registeredUser.balance ?? 0;

        state.interestRate =
          registeredUser.interestRate ?? 1.2;
      })

      // Recipient verification.
      .addCase(verifyTransferRecipient.pending, (state) => {
        state.verifyingRecipient = true;
        state.verifiedRecipient = null;
        state.recipientError = null;
        state.transferError = null;
      })

      .addCase(verifyTransferRecipient.fulfilled, (state, action) => {
        state.verifyingRecipient = false;

        state.verifiedRecipient = action.payload.recipient;

        state.recipientError = null;
      })

      .addCase(verifyTransferRecipient.rejected, (state, action) => {
        state.verifyingRecipient = false;
        state.verifiedRecipient = null;

        state.recipientError =
          action.payload?.message ||
          'Recipient verification failed.';
      })

      // Transfer processing.
      .addCase(executeMoneyTransfer.pending, (state) => {
        state.transferLoading = true;
        state.transferError = null;
      })

      .addCase(executeMoneyTransfer.fulfilled, (state, action) => {
        state.transferLoading = false;

        state.balance = action.payload.balance;

        state.movements = action.payload.transactions || [];

        state.lastTransferReceipt = {
          referenceNumber: action.payload.referenceNumber,
          balance: action.payload.balance,
        };

        state.verifiedRecipient = null;
      })

      .addCase(executeMoneyTransfer.rejected, (state, action) => {
        state.transferLoading = false;

        state.transferError =
          action.payload?.message || 'Transfer failed.';
      })

      // Logout.
      .addCase(logoutUser.fulfilled, (state) => {
        return {
          ...initialState,
        };
      });
  },
});

export const {
  toggleSort,
  resetTransferState,
} = bankingSlice.actions;

export default bankingSlice.reducer;