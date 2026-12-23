import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { apiClient } from "@/services/api/client";
import {
  API_ENDPOINTS,
  EMPLOYEE_REQUESTS_STORAGE_KEY,
} from "@/services/api/endpoints";
import { storageService } from "@/services/storage/localStorage";
import type {
  CreateRequestPayload,
  EmployeeRequest,
  RequestStatus,
} from "@/features/requests/types/request.types";

const REQUEST_STATUSES = new Set<RequestStatus>([
  "Pending",
  "Approved",
  "Rejected",
]);
export const DELETED_REQUEST_IDS_STORAGE_KEY =
  "zeka_deleted_employee_request_ids";

async function markRequestRemoved(id: string): Promise<void> {
  const requests = await requestService.getRequests();
  if (!requests.some((request) => request.id === id)) {
    throw new Error("Request not found.");
  }

  const deletedIds = storageService.get<string[]>(
    DELETED_REQUEST_IDS_STORAGE_KEY,
    [],
  );
  try {
    window.localStorage.setItem(
      DELETED_REQUEST_IDS_STORAGE_KEY,
      JSON.stringify([...new Set([...deletedIds, id])]),
    );
  } catch {
    throw new Error("Could not remove request from browser storage.");
  }
}

export const requestService = {
  getRequests: async (): Promise<EmployeeRequest[]> => {
    const response = await apiClient.get(API_ENDPOINTS.requests.getAll);
    const storedRequests = storageService.get<EmployeeRequest[]>(
      EMPLOYEE_REQUESTS_STORAGE_KEY,
      [],
    );
    const storedById = new Map(
      storedRequests.map((request) => [request.id, request]),
    );
    const deletedIds = new Set(
      storageService.get<string[]>(DELETED_REQUEST_IDS_STORAGE_KEY, []),
    );
    return response.data
      .map((request) => storedById.get(request.id) ?? request)
      .filter(
        (request) =>
          REQUEST_STATUSES.has(request.status) && !deletedIds.has(request.id),
      );
  },

  async createRequest(payload: CreateRequestPayload): Promise<EmployeeRequest> {
    const response = await apiClient.post(
      API_ENDPOINTS.requests.create,
      payload,
    );
    return response.data;
  },

  async updateRequest(
    id: string,
    payload: CreateRequestPayload,
  ): Promise<EmployeeRequest> {
    const requests = await requestService.getRequests();
    const existing = requests.find((request) => request.id === id);
    if (!existing) throw new Error("Request not found.");
    const activeUserId = storageService.get<{ user?: { id?: string } } | null>(
      "zeka_auth_session",
      null,
    )?.user?.id;
    if (
      existing.employeeId !== DEFAULT_EMPLOYEE.id &&
      existing.employeeId !== activeUserId
    ) {
      throw new Error("You can only edit your own requests.");
    }
    if (existing.kind !== payload.kind) {
      throw new Error("The request type cannot be changed.");
    }

    const updated: EmployeeRequest = {
      ...existing,
      ...payload,
      id: existing.id,
      employeeName: existing.employeeName,
      employeeId: existing.employeeId,
      managerName: existing.managerName,
      managerId: existing.managerId,
      requestedOn: existing.requestedOn,
      requestedTime: existing.requestedTime,
      teamLeadReviewedOn: existing.teamLeadReviewedOn,
      hrReviewedOn: existing.hrReviewedOn,
      status: existing.status,
      teamLeadApproval: existing.teamLeadApproval,
      hrApproval: existing.hrApproval,
    };
    try {
      window.localStorage.setItem(
        EMPLOYEE_REQUESTS_STORAGE_KEY,
        JSON.stringify(
          requests.map((request) => (request.id === id ? updated : request)),
        ),
      );
    } catch {
      throw new Error("Could not save request changes in browser storage.");
    }
    return updated;
  },

  /** HR Manager has no one above them in the app, so they approve their own request. */
  async approveOwnRequest(id: string): Promise<EmployeeRequest> {
    const requests = await requestService.getRequests();
    const existing = requests.find((request) => request.id === id);
    if (!existing) throw new Error("Request not found.");
    if (existing.status !== "Pending") {
      throw new Error("This request has already been reviewed.");
    }
    const updated: EmployeeRequest = {
      ...existing,
      status: "Approved",
      hrApproval: "Approved",
      hrReviewedOn: new Date().toISOString().slice(0, 10),
    };
    try {
      window.localStorage.setItem(
        EMPLOYEE_REQUESTS_STORAGE_KEY,
        JSON.stringify(
          requests.map((request) => (request.id === id ? updated : request)),
        ),
      );
    } catch {
      throw new Error("Could not save the approval in browser storage.");
    }
    return updated;
  },

  async deleteRequest(id: string): Promise<void> {
    await markRequestRemoved(id);
  },

  async revokeRequest(id: string): Promise<void> {
    await markRequestRemoved(id);
  },
};
