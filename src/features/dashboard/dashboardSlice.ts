import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import type {
  AttendanceRangeKey,
  DashboardSnapshot,
} from "@/features/dashboard/types/dashboard.types";

interface DashboardState {
  snapshot: DashboardSnapshot | null;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  hoursRange: AttendanceRangeKey;
  summaryRange: AttendanceRangeKey;
  birthdayIndex: number;
  wishedIds: string[];
}

const initialState: DashboardState = {
  snapshot: null,
  loading: false,
  actionLoading: false,
  error: null,
  hoursRange: "5d",
  summaryRange: "5d",
  birthdayIndex: 0,
  wishedIds: [],
};

export const fetchDashboard = createAsyncThunk("dashboard/fetch", async () => {
  return dashboardService.getDashboard();
});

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
    sendBirthdayWish(state, action: PayloadAction<string>) {
      if (!state.wishedIds.includes(action.payload)) {
        state.wishedIds.push(action.payload);
      }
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
      })
      .addCase(performClockOut.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? "Clock-out failed.";
      })
      .addCase(performResetAttendance.fulfilled, (state, action) => {
        state.snapshot = action.payload;
      })
      .addCase(markAllNotifsRead.fulfilled, (state, action) => {
        if (state.snapshot) {
          state.snapshot.notifications = action.payload;
        }
      })
      .addCase(markNotifRead.fulfilled, (state, action) => {
        if (state.snapshot) {
          state.snapshot.notifications = action.payload;
        }
      });
  },
});

export const { setHoursRange, setSummaryRange, setBirthdayIndex, sendBirthdayWish } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
