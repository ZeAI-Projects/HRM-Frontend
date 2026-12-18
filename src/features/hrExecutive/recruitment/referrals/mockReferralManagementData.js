import { MOCK_EMPLOYEE_PROFILE } from "@/features/recruitment/mockEmployeeProfile";
import { MOCK_REFERRAL_JOBS } from "@/features/recruitment/referrals/services/mockReferralData";

/**
 * Mock data for the HR Executive "Referral Management" tab: referrals submitted by every
 * employee. Held in memory so Approve / Reject is reflected until the page reloads.
 */
const FIRST_PAGE = [
  ["0182", "Aarav Sharma", "Pending", "ref-job-1"],
  ["0174", "Maya Patel", "Approved", "ref-job-2"],
  ["0135", "Preity Kapoor", "Pending", "ref-job-3"],
  ["0123", "Alex Martin", "Approved", "ref-job-4"],
  ["0102", "Rohan Mehta", "Rejected", "ref-job-5"],
  ["0090", "Kanishka Sharma", "Pending", "ref-job-6"],
  ["0076", "Paul Harris", "Rejected", "ref-job-7"],
  ["0064", "John Doe", "Approved", "ref-job-8"],
  ["0035", "Eleesa Fedrick", "Approved", "ref-job-9"],
  ["0015", "Diwan Sharma", "Approved", "ref-job-10"],
];

const EXTRA_CANDIDATES = [
  "Nisha Rao", "Vikram Joshi", "Ishita Verma", "Arjun Nair", "Sana Khan",
  "Tarun Bhat", "Meera Iyer", "Karan Malhotra", "Divya Menon", "Rahul Das",
];
const REFERRERS = ["John Doe", "Maya Chen", "Sofia Williams", "Ravi Patel", "Alex Johnson"];
const RELATIONSHIPS = ["Former colleague", "Friend", "College batchmate", "Ex-manager", "Family friend"];
const STATUSES = ["Pending", "Approved", "Rejected", "Pending", "Approved"];
const NOTES = {
  Pending: "The referral is waiting for HR review.",
  Approved: "The referral was approved and the candidate is in the interview stage.",
  Rejected: "The referral was not taken forward.",
};

const BASE_REFERRAL_NUMBER = Number(MOCK_EMPLOYEE_PROFILE.referralId.split("-").pop());

const slug = (name) => name.toLowerCase().replace(/[^a-z]+/g, ".");

function build(count) {
  return Array.from({ length: count }, (_, i) => {
    const preset = FIRST_PAGE[i];
    const candidateName = preset ? preset[1] : EXTRA_CANDIDATES[i % EXTRA_CANDIDATES.length];
    const status = preset ? preset[2] : STATUSES[i % STATUSES.length];
    const job = MOCK_REFERRAL_JOBS.find((item) => item.id === (preset ? preset[3] : `ref-job-${(i % 10) + 1}`));
    return {
      id: `hr-referral-${i + 1}`,
      // EMP-REF-00842, EMP-REF-00843, ... (starts from the mock employee referral code)
      referralId: `EMP-REF-${String(BASE_REFERRAL_NUMBER + i).padStart(5, "0")}`,
      candidateName,
      candidateEmail: `${slug(candidateName)}@email.com`,
      phone: `+91 98765 ${String(43210 + i * 7).slice(-5)}`,
      relationship: RELATIONSHIPS[i % RELATIONSHIPS.length],
      referredBy: REFERRERS[i % REFERRERS.length],
      jobId: job.id,
      jobTitle: job.title,
      role: job.role,
      location: job.location,
      employmentType: job.employmentType,
      submittedAt: "2026-07-20",
      status,
      lastUpdated: "08 July 2026",
      updateNote: NOTES[status],
      recommendationReason:
        "I have experience building clear financial workflows and collaborating across product, design, and operations teams. I am excited to bring that perspective to this role.",
      resumeName: `${candidateName.replace(/\s+/g, "_")}_Resume.pdf`,
    };
  });
}

export const MOCK_REFERRAL_MANAGEMENT = build(90);
