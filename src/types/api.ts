export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiResponse<TData> {
  data: TData;
  message?: string;
}

export interface ApiEndpoint<TRequest = void, TResponse = unknown> {
  path: string;
  method: HttpMethod;
  mockResponse?: (request: TRequest) => TResponse;
}
