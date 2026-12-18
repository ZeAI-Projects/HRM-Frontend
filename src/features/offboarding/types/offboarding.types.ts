export interface OffboardingRequestPayload {
  resignationDate: string;
  proposedLastWorkingDay: string;
  reason: string;
  comments: string;
  documents: Array<{
    name: string;
    description: string;
  }>;
}

export type OffboardingRequestStatus = "Pending approval" | "Revoked";

export interface OffboardingRequestReceipt {
  id: string;
  status: OffboardingRequestStatus;
  submittedOn: string;
}

export interface RevokeOffboardingResponse {
  requestId: string;
  status: "Revoked";
}

/* ---------- HR Manager: team offboarding ---------- */

export type TeamOffboardingStatus = "Pending" | "Approved" | "Rejected";

/** The decision an HR Manager can record on a pending request. */
export type TeamOffboardingDecision = Exclude<TeamOffboardingStatus, "Pending">;

export interface TeamOffboardingRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  domain: string;
  role: string;
  reportsTo: string;
  /** ISO date (yyyy-mm-dd). */
  dateOfJoining: string;
  /** ISO date the request was raised. */
  requestDate: string;
  resignationDate: string;
  proposedLastWorkingDay: string;
  reason: string;
  comments: string;
  documents: Array<{ name: string; description: string }>;
  status: TeamOffboardingStatus;
}
