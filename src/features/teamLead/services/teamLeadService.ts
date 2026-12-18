import type { AttendanceSessionState, NotificationItem } from "@/features/dashboard/types/dashboard.types";
import {
  buildTlPersonalSnapshot,
  INITIAL_TEAM_UPDATES,
  INITIAL_TL_ATTENDANCE,
  INITIAL_TL_NOTIFICATIONS,
  MOCK_TEAM_DIRECTORY,
  TEAM_ATTENDANCE_RANGES,
  TEAM_AVAILABILITY_DAYS,
} from "@/features/teamLead/data/mockTeamLeadData";
import type {
  TeamLeadDashboardSnapshot,
  TeamMemberProfile,
  TeamMemberRecord,
} from "@/features/teamLead/types/teamLead.types";
import { storageService } from "@/services/storage/localStorage";

const TL_STORAGE_KEYS = {
  ATTENDANCE: "zeka_tl_dashboard_attendance",
  NOTIFICATIONS: "zeka_tl_notifications",
} as const;

function readAttendance(): AttendanceSessionState {
  return storageService.get<AttendanceSessionState>(
    TL_STORAGE_KEYS.ATTENDANCE,
    INITIAL_TL_ATTENDANCE,
  );
}

function readNotifications(): NotificationItem[] {
  const storedById = new Map(
    storageService
      .get<NotificationItem[]>(TL_STORAGE_KEYS.NOTIFICATIONS, [])
      .filter(
        (notification): notification is NotificationItem =>
          Boolean(
            notification &&
              typeof notification === "object" &&
              "id" in notification,
          ),
      )
      .map((notification) => [notification.id, notification]),
  );
  return INITIAL_TL_NOTIFICATIONS.map((notification) => ({
    ...notification,
    read: storedById.get(notification.id)?.read ?? notification.read,
  }));
}

export const teamLeadService = {
  async getDashboardSnapshot(): Promise<TeamLeadDashboardSnapshot> {
    const attendance = readAttendance();
    const notifications = readNotifications();
    return {
      personal: buildTlPersonalSnapshot(attendance, notifications),
      teamAttendanceRanges: TEAM_ATTENDANCE_RANGES,
      availabilityDays: TEAM_AVAILABILITY_DAYS,
      teamUpdates: INITIAL_TEAM_UPDATES,
    };
  },

  async clockIn(): Promise<TeamLeadDashboardSnapshot> {
    const prev = readAttendance();
    const next: AttendanceSessionState = {
      ...prev,
      status: "checked-in",
      clockInTime: "09:00 AM",
      clockOutTime: null,
      breakMinutes: 0,
      todayMinutes: 462,
    };
    storageService.set(TL_STORAGE_KEYS.ATTENDANCE, next);
    return this.getDashboardSnapshot();
  },

  async toggleBreak(): Promise<TeamLeadDashboardSnapshot> {
    const prev = readAttendance();
    const next: AttendanceSessionState =
      prev.status === "checked-in"
        ? {
            ...prev,
            status: "on-break",
            breakMinutes: prev.breakMinutes === 0 ? 12 : prev.breakMinutes,
          }
        : { ...prev, status: "checked-in" };
    storageService.set(TL_STORAGE_KEYS.ATTENDANCE, next);
    return this.getDashboardSnapshot();
  },

  async clockOut(): Promise<TeamLeadDashboardSnapshot> {
    const prev = readAttendance();
    const next: AttendanceSessionState = {
      ...prev,
      status: "checked-out",
      clockInTime: prev.clockInTime ?? "09:00 AM",
      clockOutTime: "05:42 PM",
      breakMinutes: prev.breakMinutes || 12,
      todayMinutes: 462, // 31h 30m + 7h 42m = 39h 12m (matches 7_TL)
    };
    storageService.set(TL_STORAGE_KEYS.ATTENDANCE, next);
    return this.getDashboardSnapshot();
  },

  async resetAttendanceDemo(): Promise<TeamLeadDashboardSnapshot> {
    storageService.set(TL_STORAGE_KEYS.ATTENDANCE, INITIAL_TL_ATTENDANCE);
    storageService.remove("zeka_tl_performance_reviews");
    storageService.remove("zeka_tl_performance_reviews_v2");
    storageService.set(
      TL_STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_TL_NOTIFICATIONS.map((notification) => ({
        ...notification,
        read: false,
      })),
    );
    return this.getDashboardSnapshot();
  },

  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    const next = readNotifications().map((n) => ({ ...n, read: true }));
    storageService.set(TL_STORAGE_KEYS.NOTIFICATIONS, next);
    return next;
  },

  async markNotificationRead(id: string): Promise<NotificationItem[]> {
    const next = readNotifications().map((n) =>
      n.id === id ? { ...n, read: true } : n,
    );
    storageService.set(TL_STORAGE_KEYS.NOTIFICATIONS, next);
    return next;
  },

  async getDirectoryMembers(): Promise<TeamMemberRecord[]> {
    return MOCK_TEAM_DIRECTORY;
  },

  async getResourceProfile(memberId: string): Promise<TeamMemberProfile | null> {
    const record = MOCK_TEAM_DIRECTORY.find(
      (item) => item.id.toLowerCase() === memberId.toLowerCase(),
    );
    return record?.profile ?? null;
  },
};
