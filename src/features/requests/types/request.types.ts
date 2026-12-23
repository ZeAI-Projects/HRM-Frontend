export type RequestKind = "leave" | "permission" | "wfh";

export type ApprovalState = "Pending" | "Approved" | "Rejected" | "Not sent";

export type RequestStatus = "Pending" | "Approved" | "Rejected";

/** Who raised the request. Missing value means a regular employee. */
export type RequesterRole =
  | "employee"
  | "team-lead"
  | "hr-executive"
  | "hr-manager";

export interface RequestDraft {
  kind: RequestKind;
  title: string;
  description: string;
  projectName: string;
  startDate: string;
  endDate: string;
  contactNumber: string;
  leaveType: string;
  leaveDuration: "full" | "half";
  hours: string;
  startTime: string;
  endTime: string;
}

export interface CreateRequestPayload {
  kind: RequestKind;
  title: string;
  description: string;
  projectName: string;
  startDate: string;
  endDate: string;
  contactNumber: string;
  leaveType?: string;
  leaveDuration?: "full" | "half";
  hours?: number;
  startTime?: string;
  endTime?: string;
}

export interface EmployeeRequest extends CreateRequestPayload {
  id: string;
  employeeName: string;
  employeeId: string;
  managerName: string;
  managerId: string;
  requestedOn: string;
  requestedTime?: string;
  teamLeadReviewedOn?: string;
  hrReviewedOn?: string;
  status: RequestStatus;
  teamLeadApproval: ApprovalState;
  hrApproval: ApprovalState;
  consumedWfhDays?: number;
  requesterRole?: RequesterRole;
}
