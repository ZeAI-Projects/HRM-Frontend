export type AttendanceStatus = "before" | "checked-in" | "on-break" | "checked-out";

export type AttendanceRangeKey = "5d" | "3m" | "12m";

export interface AttendanceSessionState {
  status: AttendanceStatus;
  clockInTime: string | null;
  clockOutTime: string | null;
  breakMinutes: number;
  todayMinutes: number;
  weeklyMinutesBase: number;
  dailyAvgMinutesBase: number;
}

export interface AttendanceBarItem {
  label: string;
  hours: number;
}

export interface AttendanceRangeStats {
  label: string;
  bars: AttendanceBarItem[];
  presentDays: number;
  onLeaveDays: number;
  absentDays: number;
  leaveSummaryText?: string;
  totalWorkdays: number;
  onTimeClockIns: number;
  onTimeTotal: number;
  summaryNote: string;
}

export interface DashboardAnnouncementPreview {
  id: string;
  title: string;
  summary: string;
  date: string;
}

export interface DashboardHolidayPreview {
  id: string;
  month: string;
  day: string;
  name: string;
  weekday: string;
  type: "Public" | "Optional";
}

export interface TeamBirthdayItem {
  id: string;
  initials: string;
  name: string;
  roleDept: string;
  dateLabel: string;
  message: string;
  subMessage: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  route: string;
  isTeamRequest?: boolean;
}

export interface DashboardSnapshot {
  employee: {
    id: string;
    name: string;
    initials: string;
    email: string;
    role: string;
    scheduledShift: string;
    shiftLabel: string;
  };
  snapshotDateLabel: string;
  attendance: AttendanceSessionState;
  kpis: {
    workingDaysLeft: number;
    workingDaysNote: string;
    leavesAvailable: number;
    leavesNote: string;
    permissionHoursLeft: number;
    permissionNote: string;
    hoursClockedNote: string;
  };
  ranges: Record<AttendanceRangeKey, AttendanceRangeStats>;
  announcements: DashboardAnnouncementPreview[];
  upcomingHolidays: DashboardHolidayPreview[];
  teamBirthdays: TeamBirthdayItem[];
  notifications: NotificationItem[];
}
