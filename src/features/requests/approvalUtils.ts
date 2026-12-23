import type { DemoRoleId } from "@/features/authentication/roles";
import type {
  EmployeeRequest,
  RequesterRole,
  RequestStatus,
} from "@/features/requests/types/request.types";

export function getTeamLeadOwnRequestHrApproval(
  request: EmployeeRequest,
): RequestStatus {
  return request.hrApproval === "Not sent"
    ? request.status
    : request.hrApproval;
}

export function getRequesterRole(request: EmployeeRequest): RequesterRole {
  return request.requesterRole ?? "employee";
}

/** Team Lead / HR requests skip the TL stage and go straight to HR. */
export function isSingleStageRequest(request: EmployeeRequest): boolean {
  return getRequesterRole(request) !== "employee";
}

/** True when the request is waiting on an HR decision right now. */
export function canHrReviewRequest(request: EmployeeRequest): boolean {
  if (isSingleStageRequest(request)) return request.hrApproval === "Pending";
  return (
    request.kind !== "permission" &&
    request.teamLeadApproval === "Approved" &&
    request.hrApproval === "Pending"
  );
}

/** HR Executive and HR Manager see plain "Approval"; others see "HR Approval". */
export function getHrApprovalLabel(demoRole?: DemoRoleId): string {
  return demoRole === "hr-manager" || demoRole === "hr-executive"
    ? "Approval"
    : "HR Approval";
}

export const REQUESTER_ROLE_LABEL: Record<RequesterRole, string> = {
  employee: "Employee",
  "team-lead": "Team Lead",
  "hr-executive": "HR Executive",
  "hr-manager": "HR Manager",
};
