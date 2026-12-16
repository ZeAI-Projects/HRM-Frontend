import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { INITIAL_NOTIFICATIONS } from "@/services/api/endpoints";
import type {
  AttendanceRangeKey,
  DashboardSnapshot,
  NotificationItem,
} from "@/features/dashboard/types/dashboard.types";

interface DashboardState {
  snapshot: DashboardSnapshot | null;
  notifications: NotificationItem[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  hoursRange: AttendanceRangeKey;
  summaryRange: AttendanceRangeKey;
  birthdayIndex: number;
}

const initialState: DashboardState = {
  snapshot: null,
  notifications: INITIAL_NOTIFICATIONS.map((item) => ({ ...item })),
  loading: false,
  actionLoading: false,
  error: null,
  hoursRange: "5d",
  summaryRange: "5d",
  birthdayIndex: 0,
};

export const fetchDashboard = createAsyncThunk("dashboard/fetch", async () => {
  return dashboardService.getDashboard();
});

export const fetchNotifications = createAsyncThunk(
  "dashboard/fetchNotifications",
  async () => {
    return dashboardService.getNotifications();
  },
);

export const performClockIn = createAsyncThunk("dashboard/clockIn", async () => {
  await dashboardService.clockIn();
  return dashboardService.getDashboard();
});

export const performToggleBreak = createAsyncThunk("dashboard/toggleBreak", async () => {
  await dashboardService.toggleBreak();
  return dashboardService.getDashboard();
});

export const performClockOut = createAsyncThunk("dashboard/clockOut", async () => {
  await dashboardService.clockOut();
  return dashboardService.getDashboard();
});

export const performResetAttendance = createAsyncThunk("dashboard/reset", async () => {
  await dashboardService.resetAttendanceDemo();
  return dashboardService.getDashboard();
});

export const markAllNotifsRead = createAsyncThunk("dashboard/markAllNotifsRead", async () => {
  return dashboardService.markAllNotificationsRead();
});

export const markNotifRead = createAsyncThunk("dashboard/markNotifRead", async (id: string) => {
  return dashboardService.markNotificationRead(id);
});

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setHoursRange(state, action: PayloadAction<AttendanceRangeKey>) {
      state.hoursRange = action.payload;
    },
    setSummaryRange(state, action: PayloadAction<AttendanceRangeKey>) {
      state.summaryRange = action.payload;
    },
    setBirthdayIndex(state, action: PayloadAction<number>) {
      state.birthdayIndex = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.snapshot = action.payload;
        state.notifications = action.payload.notifications;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload;
        if (state.snapshot) {
          state.snapshot.notifications = action.payload;
        }
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to load dashboard data.";
      })
      .addCase(performClockIn.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performClockIn.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.snapshot = action.payload;
        state.notifications = action.payload.notifications;
      })
      .addCase(performClockIn.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? "Clock-in failed.";
      })
      .addCase(performToggleBreak.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performToggleBreak.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.snapshot = action.payload;
        state.notifications = action.payload.notifications;
      })
      .addCase(performToggleBreak.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? "Unable to update break status.";
      })
      .addCase(performClockOut.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performClockOut.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.snapshot = action.payload;
        state.notifications = action.payload.notifications;
      })
      .addCase(performClockOut.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? "Clock-out failed.";
      })
      .addCase(performResetAttendance.fulfilled, (state, action) => {
        state.snapshot = action.payload;
        state.notifications = action.payload.notifications;
      })
      .addCase(markAllNotifsRead.fulfilled, (state, action) => {
        state.notifications = action.payload;
        if (state.snapshot) {
          state.snapshot.notifications = action.payload;
        }
      })
      .addCase(markNotifRead.fulfilled, (state, action) => {
        state.notifications = action.payload;
        if (state.snapshot) {
          state.snapshot.notifications = action.payload;
        }
      });
  },
});

export const { setHoursRange, setSummaryRange, setBirthdayIndex } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
