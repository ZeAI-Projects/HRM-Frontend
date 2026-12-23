import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { TEAM_OFFBOARDING_REQUESTS } from "@/features/offboarding/mockData";
import type {
  OffboardingRequestPayload,
  OffboardingRequestReceipt,
  RevokeOffboardingResponse,
  TeamOffboardingRequest,
} from "@/features/offboarding/types/offboarding.types";

/**
 * In-memory stand-in for the team offboarding API. Swap the team methods below
 * for apiClient calls (add them to API_ENDPOINTS.offboarding) when the backend exists.
 */
let teamRequestStore: TeamOffboardingRequest[] = TEAM_OFFBOARDING_REQUESTS.map(
  (request) => ({ ...request }),
);

export const offboardingService = {
  async submitRequest(
    payload: OffboardingRequestPayload,
  ): Promise<OffboardingRequestReceipt> {
    const response = await apiClient.post(
      API_ENDPOINTS.offboarding.create,
      payload,
    );
    return response.data;
  },

  async revokeRequest(requestId: string): Promise<RevokeOffboardingResponse> {
    const response = await apiClient.patch(API_ENDPOINTS.offboarding.revoke, {
      requestId,
    });
    return response.data;
  },

  async listTeamRequests(): Promise<TeamOffboardingRequest[]> {
    return teamRequestStore.map((request) => ({ ...request }));
  },

  async getTeamRequest(
    requestId: string,
  ): Promise<TeamOffboardingRequest | null> {
    const request = teamRequestStore.find((item) => item.id === requestId);
    return request ? { ...request } : null;
  },

  async deleteTeamRequest(requestId: string): Promise<void> {
    teamRequestStore = teamRequestStore.filter((item) => item.id !== requestId);
  },
};
