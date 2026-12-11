import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type {
  PerformanceDashboardData,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";

export const performanceDashboardService = {
  async getDashboard(
    period: PerformancePeriod,
  ): Promise<PerformanceDashboardData> {
    const response = await apiClient.get(
      API_ENDPOINTS.performance.getDashboard(period),
    );
    return response.data;
  },
};
