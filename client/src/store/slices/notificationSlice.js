import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getUnreadCount } from '../../services/notificationService';

export const fetchUnreadCount = createAsyncThunk('notifications/fetchUnreadCount', async (_, { rejectWithValue }) => {
  try {
    const { data } = await getUnreadCount();
    return data.data?.unreadCount ?? 0;
  } catch (err) {
    return rejectWithValue(0);
  }
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    unreadCount: 0,
  },
  reducers: {
    addNotification(state) {
      state.unreadCount += 1;
    },
    decrementUnread(state) {
      state.unreadCount = Math.max(0, state.unreadCount - 1);
    },
    clearUnreadCount(state) {
      state.unreadCount = 0;
    },
    setUnreadCount(state, action) {
      state.unreadCount = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUnreadCount.fulfilled, (state, action) => {
      state.unreadCount = action.payload;
    });
  },
});

export const { addNotification, decrementUnread, clearUnreadCount, setUnreadCount } = notificationSlice.actions;
export default notificationSlice.reducer;
