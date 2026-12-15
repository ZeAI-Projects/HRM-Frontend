import type { ApiEndpoint, ApiResponse } from "@/types/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";
const USE_MOCK_API = import.meta.env.DEV;
const MOCK_DELAY_MS = 350;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request<TRequest, TResponse>(
  endpoint: ApiEndpoint<TRequest, TResponse>,
  payload?: TRequest,
): Promise<ApiResponse<TResponse>> {
  if (USE_MOCK_API && endpoint.mockResponse) {
    await sleep(MOCK_DELAY_MS);
    return {
      data: endpoint.mockResponse(payload as TRequest),
    };
  }

  const isGetOrDelete =
    endpoint.method === "GET" || endpoint.method === "DELETE";
  const url = `${API_BASE_URL}${endpoint.path}`;
  const response = await fetch(url, {
    method: endpoint.method,
    headers: {
      "Content-Type": "application/json",
    },
    body:
      !isGetOrDelete && payload !== undefined
        ? JSON.stringify(payload)
        : undefined,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as { message?: string };
      if (errBody?.message) {
        message = errBody.message;
      }
    } catch {
      // Fallback to status message if response body is not JSON
    }
    throw new Error(message);
  }

  const data = (await response.json()) as ApiResponse<TResponse> | TResponse;
  if (typeof data === "object" && data !== null && "data" in data) {
    return data as ApiResponse<TResponse>;
  }
  return { data: data as TResponse };
}

export const apiClient = {
  get<TRequest, TResponse>(
    endpoint: ApiEndpoint<TRequest, TResponse>,
    params?: TRequest,
  ): Promise<ApiResponse<TResponse>> {
    return request(endpoint, params);
  },

  post<TRequest, TResponse>(
    endpoint: ApiEndpoint<TRequest, TResponse>,
    body?: TRequest,
  ): Promise<ApiResponse<TResponse>> {
    return request(endpoint, body);
  },

  patch<TRequest, TResponse>(
    endpoint: ApiEndpoint<TRequest, TResponse>,
    body?: TRequest,
  ): Promise<ApiResponse<TResponse>> {
    return request(endpoint, body);
  },

  delete<TRequest, TResponse>(
    endpoint: ApiEndpoint<TRequest, TResponse>,
    body?: TRequest,
  ): Promise<ApiResponse<TResponse>> {
    return request(endpoint, body);
  },
};
