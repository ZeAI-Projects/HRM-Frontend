import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type {
  CreateRequestPayload,
  EmployeeRequest,
} from "@/features/requests/types/request.types";

export const requestService = {
  async getRequests(): Promise<EmployeeRequest[]> {
    const response = await apiClient.get(API_ENDPOINTS.requests.getAll);
    return response.data;
  },

  async createRequest(payload: CreateRequestPayload): Promise<EmployeeRequest> {
    const response = await apiClient.post(
      API_ENDPOINTS.requests.create,
      payload,
    );
    return response.data;
  },

  async cancelRequest(id: string): Promise<EmployeeRequest> {
    const response = await apiClient.patch(API_ENDPOINTS.requests.cancel, id);
    return response.data;
  },

  async deleteRequest(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.requests.delete, id);
  },
};
