import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type {
  OffboardingRequestPayload,
  OffboardingRequestReceipt,
  RevokeOffboardingResponse,
} from "@/features/offboarding/types/offboarding.types";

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
};
