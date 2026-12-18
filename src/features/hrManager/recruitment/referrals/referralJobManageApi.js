/**
 * Job Referrals – HR Manager API (create / edit / delete referral job postings).
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; the functions below change the same
 * in-memory list (MOCK_REFERRAL_JOBS) the Jobs Available grid reads, so changes show up
 * straight away (until the page is reloaded). Replace the bodies with real requests later –
 * the shapes ({ ...job } in, saved job out) stay the same.
 */
import { ROLE_OPTIONS_EXTRA } from "@/features/hrManager/recruitment/ijp/ijpManageApi";
import { MOCK_REFERRAL_JOBS } from "@/features/recruitment/referrals/services/mockReferralData";

export const REFERRAL_JOB_MANAGE_ENDPOINTS = {
  jobs: "/recruitment/referrals/management/jobs",
  job: (id) => `/recruitment/referrals/management/jobs/${id}`,
};

export function referralRoleOptions() {
  return [...new Set([...MOCK_REFERRAL_JOBS.map((job) => job.role), ...ROLE_OPTIONS_EXTRA])];
}

const stemFor = (job) =>
  String(job.role || job.title || "JOB").replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || "JOB";

/** "REF-DATA-004": first letters of the role + a running number. Existing jobs keep their own code. */
export function referralJobCodeFor(job) {
  if (job.jobCode) return job.jobCode;
  const num = String(job.id ?? "").replace(/\D/g, "").slice(-3).padStart(3, "0");
  return `REF-${stemFor(job)}-${num}`;
}

function nextCode(role) {
  const stem = stemFor({ role });
  const used = MOCK_REFERRAL_JOBS.filter((job) =>
    String(referralJobCodeFor(job)).startsWith(`REF-${stem}-`),
  ).length;
  return `REF-${stem}-${String(used + 1).padStart(3, "0")}`;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 250));

export async function createReferralJob(values) {
  await wait();
  const job = {
    id: `ref-job-${Date.now()}`,
    hasApplied: false,
    certificates: [],
    responsibilities: [],
    requirements: [],
    extraFields: [],
    ...values,
    jobCode: nextCode(values.role),
    createdAt: new Date().toISOString(),
  };
  MOCK_REFERRAL_JOBS.unshift(job);
  return job;
}

/** Published template fields are read-only; only the supplementary fields can change. */
export async function saveReferralJobFields(id, extraFields) {
  await wait();
  const job = MOCK_REFERRAL_JOBS.find((item) => item.id === id);
  if (!job) throw new Error("This referral job no longer exists.");
  job.extraFields = extraFields;
  return job;
}

export async function deleteReferralJob(id) {
  await wait();
  const index = MOCK_REFERRAL_JOBS.findIndex((item) => item.id === id);
  if (index < 0) throw new Error("This referral job no longer exists.");
  MOCK_REFERRAL_JOBS.splice(index, 1);
}
