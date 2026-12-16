import type {
  AttendanceSessionState,
  DashboardSnapshot,
  NotificationItem,
} from "@/features/dashboard/types/dashboard.types";
import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";

export const dashboardService = {
  async getDashboard(): Promise<DashboardSnapshot> {
    const res = await apiClient.get(API_ENDPOINTS.dashboard.getSnapshot);
    return res.data;
  },

  async clockIn(): Promise<AttendanceSessionState> {
    const res = await apiClient.post(API_ENDPOINTS.dashboard.clockIn);
    return res.data;
  },

  async toggleBreak(): Promise<AttendanceSessionState> {
    const res = await apiClient.post(API_ENDPOINTS.dashboard.toggleBreak);
    return res.data;
  },

  async clockOut(): Promise<AttendanceSessionState> {
    const res = await apiClient.post(API_ENDPOINTS.dashboard.clockOut);
    return res.data;
  },

  async resetAttendanceDemo(): Promise<AttendanceSessionState> {
    const res = await apiClient.post(API_ENDPOINTS.dashboard.resetAttendanceDemo);
    return res.data;
  },

  async getNotifications(): Promise<NotificationItem[]> {
    const res = await apiClient.get(API_ENDPOINTS.dashboard.getNotifications);
    return res.data;
  },

  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    const res = await apiClient.patch(API_ENDPOINTS.dashboard.markAllNotificationsRead);
    return res.data;
  },

  async markNotificationRead(id: string): Promise<NotificationItem[]> {
    const res = await apiClient.patch(API_ENDPOINTS.dashboard.markNotificationRead, id);
    return res.data;
  },
};
