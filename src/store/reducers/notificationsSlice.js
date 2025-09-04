import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "@/lib/axios";

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/notifications");
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.data?.data)) return data.data.data;
      return [];
    } catch (error) {
      return rejectWithValue(error?.response?.data ?? error.message);
    }
  }
);

export const markRead = createAsyncThunk(
  "notifications/markRead",
  async (id, { rejectWithValue }) => {
    try {
      const safeId = String(id);
      await axios.patch(`/notifications/${encodeURIComponent(safeId)}/read`);
      return safeId;
    } catch (error) {
      return rejectWithValue(error?.response?.data ?? error.message);
    }
  }
);

export const markAllRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { rejectWithValue }) => {
    try {
      await axios.patch(`/notifications/read-all`);
      return true;
    } catch (error) {
      return rejectWithValue(error?.response?.data ?? error.message);
    }
  }
);

const initialState = {
  items: [],
  unreadCount: 0,
  loading: false,
  loadedOnce: false,
  error: null,
  optimisticRead: {},
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    prependNotification(state, action) {
      const n = action.payload;
      if (!state.items.some((x) => String(x.id) === String(n.id))) {
        state.items = [n, ...state.items];
        if (!n.read && !n.read_at) state.unreadCount += 1;
      }
    },

    markAsReadOptimistically(state, action) {
      const id = action.payload;
      const idx = state.items.findIndex((x) => String(x.id) === String(id));
      if (idx >= 0 && !state.items[idx].read && !state.items[idx].read_at) {
        state.items[idx] = {
          ...state.items[idx],
          read: true,
          read_at: new Date().toISOString(),
        };
        state.unreadCount = Math.max(0, state.unreadCount - 1);
        state.optimisticRead[id] = true;
      }
    },

    clearError(state) {
      state.error = null;
    },

    resetNotifications(state) {
      state.items = [];
      state.unreadCount = 0;
      state.loadedOnce = false;
      state.error = null;
      state.optimisticRead = {};
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.loadedOnce = true;
        state.items = action.payload ?? [];
        state.unreadCount = state.items.reduce(
          (acc, n) => acc + (n.read || n.read_at ? 0 : 1),
          0
        );
        state.error = null;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.loadedOnce = true;
        state.error = action.payload || "Failed to fetch notifications";
      })

      .addCase(markRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markRead.fulfilled, (state, action) => {
        const id = action.payload;
        const idx = state.items.findIndex((x) => String(x.id) === String(id));
        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            read: true,
            read_at: state.items[idx].read_at || new Date().toISOString(),
          };
        }
        delete state.optimisticRead[id];
      })
      .addCase(markRead.rejected, (state, action) => {
        const id = action.meta.arg;
        if (state.optimisticRead[id]) {
          const idx = state.items.findIndex((x) => String(x.id) === String(id));
          if (idx >= 0) {
            if (state.items[idx].read || state.items[idx].read_at) {
              state.items[idx] = { ...state.items[idx], read: false, read_at: null };
              state.unreadCount += 1;
            }
          }
          delete state.optimisticRead[id];
        }
        state.error = action.payload || "Failed to mark notification as read";
      })
      .addCase(markAllRead.pending, (state) => {
        state.items = state.items.map((n) => ({
          ...n,
          read: true,
          read_at: n.read_at ?? new Date().toISOString(),
        }));
        state.unreadCount = 0;
        state.error = null;
        state.optimisticRead = {};
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.error = null;
      })
      .addCase(markAllRead.rejected, (state, action) => {
        state.error = action.payload || "Failed to mark all notifications as read";
      });
  },
});

export const {
  prependNotification,
  markAsReadOptimistically,
  clearError,
  resetNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
