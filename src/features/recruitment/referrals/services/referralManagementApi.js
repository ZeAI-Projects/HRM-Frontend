/**
 * Job Referrals – HR Executive API (Referral Management).
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; fetchers use in-memory mock data.
 * Replace the bodies with real requests later – the `{ items, total }` contract stays the same.
 */
import { pageRecords } from "../../ijp/utils/hrPaging";
import { MOCK_REFERRAL_MANAGEMENT } from "./mockReferralManagementData";

export const REFERRAL_HR_ENDPOINTS = {
  referrals: "/recruitment/referrals/management",
  referral: (id) => `/recruitment/referrals/management/${id}`,
};

export async function fetchReferralsForReview(params) {
  return pageRecords(MOCK_REFERRAL_MANAGEMENT, params, {
    searchKeys: ["referralId", "candidateName", "jobTitle", "role"],
    dateKey: "submittedAt",
  });
}

export async function fetchReferralFilterOptions() {
  return {
    locations: [...new Set(MOCK_REFERRAL_MANAGEMENT.map((r) => r.location))],
    roles: [...new Set(MOCK_REFERRAL_MANAGEMENT.map((r) => r.role))],
  };
}
