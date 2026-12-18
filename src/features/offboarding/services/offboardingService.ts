import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { TEAM_OFFBOARDING_REQUESTS } from "@/features/offboarding/mockData";
import type {
  OffboardingRequestPayload,
  OffboardingRequestReceipt,
  RevokeOffboardingResponse,
  TeamOffboardingDecision,
  TeamOffboardingRequest,
} from "@/features/offboarding/types/offboarding.types";

/**
 * In-memory stand-in for the team offboarding API so Approve / Reject survives
 * navigating between the grid and the review page. Swap the three team methods
 * below for apiClient calls (add them to API_ENDPOINTS.offboarding) when the backend exists.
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

  async respondToTeamRequest(
    requestId: string,
    decision: TeamOffboardingDecision,
  ): Promise<TeamOffboardingRequest> {
    const existing = teamRequestStore.find((item) => item.id === requestId);
    if (!existing) throw new Error("This offboarding request no longer exists.");
    if (existing.status !== "Pending") {
      throw new Error("A response has already been recorded for this request.");
    }
    const updated = { ...existing, status: decision };
    teamRequestStore = teamRequestStore.map((item) =>
      item.id === requestId ? updated : item,
    );
    return { ...updated };
  },
};
