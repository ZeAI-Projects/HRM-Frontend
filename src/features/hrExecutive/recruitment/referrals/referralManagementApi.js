/**
 * Job Referrals – HR Executive API (Referral Management).
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; fetchers use in-memory mock data.
 * Replace the bodies with real requests later – the `{ items, total }` contract stays the same.
 */
import { pageRecords } from "@/features/hrExecutive/recruitment/hrPaging";
import { MOCK_REFERRAL_MANAGEMENT } from "./mockReferralManagementData";

export const REFERRAL_HR_ENDPOINTS = {
  referrals: "/recruitment/referrals/management",
  referral: (id) => `/recruitment/referrals/management/${id}`,
};

export async function fetchReferralsForReview(params) {
  return pageRecords(MOCK_REFERRAL_MANAGEMENT, params, {
    searchKeys: ["candidateEmail", "referralId", "candidateName", "jobTitle", "role"],
    dateKey: "submittedAt",
  });
}

/** HR Manager: approve or reject a pending referral. */
export async function decideReferral(id, status) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const referral = MOCK_REFERRAL_MANAGEMENT.find((item) => item.id === id);
  if (!referral) throw new Error("This referral no longer exists.");
  if (referral.status !== "Pending") {
    throw new Error(`This referral is already ${referral.status.toLowerCase()}.`);
  }
  referral.status = status;
  return referral;
}

export async function fetchReferralFilterOptions() {
  return {
    locations: [...new Set(MOCK_REFERRAL_MANAGEMENT.map((r) => r.location))],
    roles: [...new Set(MOCK_REFERRAL_MANAGEMENT.map((r) => r.role))],
  };
}
