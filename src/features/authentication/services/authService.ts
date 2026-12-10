import type { AuthSession, SignInPayload } from "@/features/authentication/types/auth.types";
import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";

export const authService = {
  async signIn(payload: SignInPayload = { provider: "sso" }): Promise<AuthSession> {
    const res = await apiClient.post(API_ENDPOINTS.auth.signIn, payload);
    return res.data;
  },

  async signOut(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.auth.signOut);
  },
};
