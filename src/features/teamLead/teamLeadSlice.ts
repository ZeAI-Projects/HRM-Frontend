import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AttendanceRangeKey } from "@/features/dashboard/types/dashboard.types";
import { INITIAL_TL_NOTIFICATIONS } from "@/features/teamLead/data/mockTeamLeadData";
import { teamLeadService } from "@/features/teamLead/services/teamLeadService";
import type {
  TeamLeadDashboardSnapshot,
  TeamLeadDashboardTab,
  TeamMemberRecord,
} from "@/features/teamLead/types/teamLead.types";

interface TeamLeadState {
  dashboard: TeamLeadDashboardSnapshot | null;
  directory: TeamMemberRecord[];
  activeTab: TeamLeadDashboardTab;
  hoursRange: AttendanceRangeKey;
  summaryRange: AttendanceRangeKey;
  teamAttendanceRange: AttendanceRangeKey;
  birthdayIndex: number;
  loading: boolean;
  directoryLoading: boolean;
  actionLoading: boolean;
  error: string | null;
  notifications: typeof INITIAL_TL_NOTIFICATIONS;
}

const initialState: TeamLeadState = {
  dashboard: null,
  directory: [],
  activeTab: "personal",
  hoursRange: "5d",
  summaryRange: "5d",
  teamAttendanceRange: "5d",
  birthdayIndex: 0,
  loading: false,
  directoryLoading: false,
  actionLoading: false,
  error: null,
  notifications: INITIAL_TL_NOTIFICATIONS,
};

export const fetchTlDashboard = createAsyncThunk(
  "teamLead/fetchDashboard",
  async () => teamLeadService.getDashboardSnapshot(),
);

export const fetchTlDirectory = createAsyncThunk(
  "teamLead/fetchDirectory",
  async () => teamLeadService.getDirectoryMembers(),
);

export const performTlClockIn = createAsyncThunk(
  "teamLead/clockIn",
  async () => teamLeadService.clockIn(),
);

export const performTlToggleBreak = createAsyncThunk(
  "teamLead/toggleBreak",
  async () => teamLeadService.toggleBreak(),
);

export const performTlClockOut = createAsyncThunk(
  "teamLead/clockOut",
  async () => teamLeadService.clockOut(),
);

export const performTlResetAttendance = createAsyncThunk(
  "teamLead/resetAttendance",
  async () => teamLeadService.resetAttendanceDemo(),
);

export const markAllTlNotifsRead = createAsyncThunk(
  "teamLead/markAllNotifsRead",
  async () => teamLeadService.markAllNotificationsRead(),
);

export const markTlNotifRead = createAsyncThunk(
  "teamLead/markNotifRead",
  async (id: string) => teamLeadService.markNotificationRead(id),
);

const teamLeadSlice = createSlice({
  name: "teamLead",
  initialState,
  reducers: {
    setTlActiveTab(state, action: PayloadAction<TeamLeadDashboardTab>) {
      state.activeTab = action.payload;
    },
    setTlHoursRange(state, action: PayloadAction<AttendanceRangeKey>) {
      state.hoursRange = action.payload;
    },
    setTlSummaryRange(state, action: PayloadAction<AttendanceRangeKey>) {
      state.summaryRange = action.payload;
    },
    setTlTeamAttendanceRange(state, action: PayloadAction<AttendanceRangeKey>) {
      state.teamAttendanceRange = action.payload;
    },
    setTlBirthdayIndex(state, action: PayloadAction<number>) {
      state.birthdayIndex = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTlDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTlDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
        state.notifications = action.payload.personal.notifications;
      })
      .addCase(fetchTlDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to load Team Lead dashboard.";
      })
      .addCase(fetchTlDirectory.pending, (state) => {
        state.directoryLoading = true;
      })
      .addCase(fetchTlDirectory.fulfilled, (state, action) => {
        state.directoryLoading = false;
        state.directory = action.payload;
      })
      .addCase(fetchTlDirectory.rejected, (state, action) => {
        state.directoryLoading = false;
        state.error = action.error.message ?? "Failed to load team directory.";
      })
      .addCase(performTlClockIn.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performTlClockIn.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(performTlToggleBreak.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performTlToggleBreak.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(performTlClockOut.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performTlClockOut.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(performTlResetAttendance.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(performTlResetAttendance.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.dashboard = action.payload;
        state.notifications = action.payload.personal.notifications;
      })
      .addCase(markAllTlNotifsRead.fulfilled, (state, action) => {
        state.notifications = action.payload;
        if (state.dashboard) {
          state.dashboard.personal.notifications = action.payload;
        }
      })
      .addCase(markTlNotifRead.fulfilled, (state, action) => {
        state.notifications = action.payload;
        if (state.dashboard) {
          state.dashboard.personal.notifications = action.payload;
        }
      });
  },
});

export const {
  setTlActiveTab,
  setTlHoursRange,
  setTlSummaryRange,
  setTlTeamAttendanceRange,
  setTlBirthdayIndex,
} = teamLeadSlice.actions;

export default teamLeadSlice.reducer;
