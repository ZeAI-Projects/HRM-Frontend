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
