import type {
  EmployeeRequest,
  RequestStatus,
} from "@/features/requests/types/request.types";

export function getTeamLeadOwnRequestHrApproval(
  request: EmployeeRequest,
): RequestStatus {
  return request.hrApproval === "Not sent"
    ? request.status
    : request.hrApproval;
}
