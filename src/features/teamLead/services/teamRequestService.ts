import { storageService } from "@/services/storage/localStorage";
import {
  HR_EXECUTIVE_REQUESTS,
  HR_MANAGER_REQUESTS,
  INITIAL_TEAM_REQUESTS,
} from "@/features/teamLead/data/mockTeamRequests";
import { canHrReviewRequest } from "@/features/requests/approvalUtils";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";

// v2: seed data now includes Team Lead requests (requesterRole).
export const TEAM_REQUESTS_STORAGE_KEY = "zeka_team_member_requests_v2";

type TeamDecision = Extract<ApprovalState, "Approved" | "Rejected">;

function getStoredRequests(): EmployeeRequest[] {
  const stored = storageService.get<EmployeeRequest[]>(
    TEAM_REQUESTS_STORAGE_KEY,
    INITIAL_TEAM_REQUESTS,
  );
  // Added after v2 was first saved, so merge in any that storage lacks.
  const known = new Set(stored.map((request) => request.id));
  return [
    ...stored,
    ...HR_EXECUTIVE_REQUESTS.filter((request) => !known.has(request.id)),
    ...HR_MANAGER_REQUESTS.filter((request) => !known.has(request.id)),
  ];
}

function getDateDuration(request: EmployeeRequest): number {
  const start = new Date(`${request.startDate}T00:00:00`).getTime();
  const end = new Date(`${request.endDate}T00:00:00`).getTime();
  const days = Math.floor((end - start) / 86_400_000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 0;
}

function withConsumedWfh(requests: EmployeeRequest[]): EmployeeRequest[] {
  const consumedByEmployee = new Map<string, number>();
  for (const request of requests) {
    if (request.kind === "wfh" && request.status === "Approved") {
      consumedByEmployee.set(
        request.employeeId,
        (consumedByEmployee.get(request.employeeId) ?? 0) +
          getDateDuration(request),
      );
    }
  }
  return requests.map((request) =>
    request.kind === "wfh"
      ? {
          ...request,
          consumedWfhDays: consumedByEmployee.get(request.employeeId) ?? 0,
        }
      : request,
  );
}

export const teamRequestService = {
  async getTeamRequests(kind?: RequestKind): Promise<EmployeeRequest[]> {
    const requests = withConsumedWfh(getStoredRequests());
    return kind
      ? requests.filter((request) => request.kind === kind)
      : requests;
  },

  async updateTeamLeadApproval(
    id: string,
    decision: TeamDecision,
  ): Promise<EmployeeRequest> {
    const requests = getStoredRequests();
    const existing = requests.find((request) => request.id === id);
    if (!existing) throw new Error("Team request not found.");
    if (existing.teamLeadApproval !== "Pending") {
      throw new Error(
        "This request has already been reviewed by the Team Lead.",
      );
    }

    const updated: EmployeeRequest = {
      ...existing,
      status: decision,
      teamLeadApproval: decision,
      teamLeadReviewedOn: new Date().toISOString().slice(0, 10),
      hrApproval:
        existing.kind === "permission"
          ? "Not sent"
          : decision === "Approved"
            ? "Pending"
            : "Not sent",
    };
    const updatedRequests = requests.map((request) =>
      request.id === id ? updated : request,
    );
    try {
      window.localStorage.setItem(
        TEAM_REQUESTS_STORAGE_KEY,
        JSON.stringify(updatedRequests),
      );
    } catch {
      throw new Error(
        "Could not save team request changes in browser storage.",
      );
    }
    const savedRequest = withConsumedWfh(updatedRequests).find(
      (request) => request.id === id,
    );
    if (!savedRequest)
      throw new Error("Team request update could not be read.");
    return savedRequest;
  },

  async updateHrApproval(
    id: string,
    decision: TeamDecision,
  ): Promise<EmployeeRequest> {
    const requests = getStoredRequests();
    const existing = requests.find((request) => request.id === id);
    if (!existing) throw new Error("Team request not found.");
    if (existing.hrApproval === "Approved" || existing.hrApproval === "Rejected") {
      throw new Error("This request has already been reviewed by HR.");
    }
    if (!canHrReviewRequest(existing)) {
      throw new Error(
        existing.kind === "permission" &&
          (existing.requesterRole ?? "employee") === "employee"
          ? "Employee permissions are reviewed at Team Lead level only."
          : "This request has not been approved by Team Lead yet.",
      );
    }

    const updated: EmployeeRequest = {
      ...existing,
      status: decision,
      hrApproval: decision,
      hrReviewedOn: new Date().toISOString().slice(0, 10),
    };
    const updatedRequests = requests.map((request) =>
      request.id === id ? updated : request,
    );
    try {
      window.localStorage.setItem(
        TEAM_REQUESTS_STORAGE_KEY,
        JSON.stringify(updatedRequests),
      );
    } catch {
      throw new Error(
        "Could not save team request changes in browser storage.",
      );
    }
    const savedRequest = withConsumedWfh(updatedRequests).find(
      (request) => request.id === id,
    );
    if (!savedRequest)
      throw new Error("Team request update could not be read.");
    return savedRequest;
  },
};
