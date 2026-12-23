import type { TeamOffboardingRequest } from "@/features/offboarding/types/offboarding.types";

export interface OffboardingFormValues {
  resignationDate: string;
  proposedLastWorkingDay: string;
  reason: string;
  comments: string;
  confirmed: boolean;
}

export interface OffboardingDocument {
  id: string;
  name: string;
  description: string;
}

export const OFFBOARDING_FORM_DEFAULTS: OffboardingFormValues = {
  resignationDate: "",
  proposedLastWorkingDay: "",
  reason: "",
  comments: "",
  confirmed: false,
};

export const OFFBOARDING_REASON_OPTIONS = [
  "Career Growth",
  "Higher Studies",
  "Personal Reasons",
  "Relocation",
  "Other",
];

export const OFFBOARDING_DOCUMENTS: OffboardingDocument[] = [];

const RESIGNATION_LETTER = { name: "Resignation_Letter.pdf", description: "PDF document" };
const SUPPORTING_DOCUMENT = { name: "Supporting_Document.pdf", description: "PDF document" };

/** Mock data for the HR Manager's Team Offboarding grid. Replace with the API response. */
export const TEAM_OFFBOARDING_REQUESTS: TeamOffboardingRequest[] = [
  {
    id: "off-001",
    employeeId: "ZeAI002",
    employeeName: "Maya Chen",
    domain: "Resource & Development",
    role: "Team Lead",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2026-11-02",
    requestDate: "2026-11-10",
    resignationDate: "2026-12-15",
    proposedLastWorkingDay: "2027-02-15",
    reason: "Career Growth",
    comments:
      "I am seeking an opportunity to grow in a broader technical role and expand my skill set with more strategic responsibilities.",
    documents: [RESIGNATION_LETTER, SUPPORTING_DOCUMENT],
    status: "Notice Period",
  },
  {
    id: "off-002",
    employeeId: "ZeAI1042",
    employeeName: "Alex Johnson",
    domain: "AI",
    role: "AI Engineer",
    reportsTo: "Maya Chen - ZeAI002",
    dateOfJoining: "2025-06-16",
    requestDate: "2026-11-11",
    resignationDate: "2026-11-11",
    proposedLastWorkingDay: "2027-02-11",
    reason: "Higher Studies",
    comments: "I have been accepted into a master's programme and plan to start full-time studies next year.",
    documents: [RESIGNATION_LETTER],
    status: "Notice Period",
  },
  {
    id: "off-003",
    employeeId: "ZeAI1032",
    employeeName: "Sofia Williams",
    domain: "Design",
    role: "UI/UX Designer",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2024-03-04",
    requestDate: "2026-12-08",
    resignationDate: "2026-12-08",
    proposedLastWorkingDay: "2027-03-08",
    reason: "Relocation",
    comments: "My family is relocating abroad and I will not be able to continue in this role from there.",
    documents: [RESIGNATION_LETTER],
    status: "Offboarded",
  },
  {
    id: "off-004",
    employeeId: "ZeAI1054",
    employeeName: "Ravi Patel",
    domain: "Data",
    role: "Data Analyst",
    reportsTo: "Maya Chen - ZeAI002",
    dateOfJoining: "2025-01-20",
    requestDate: "2027-01-06",
    resignationDate: "2027-01-06",
    proposedLastWorkingDay: "2027-04-06",
    reason: "Personal Reasons",
    comments: "I need to step away from work for personal reasons and would like to begin my notice period.",
    documents: [RESIGNATION_LETTER],
    status: "Revoked",
  },
  {
    id: "off-005",
    employeeId: "ZeAI0111",
    employeeName: "Kanishka Sharma",
    domain: "QA",
    role: "QA Engineer",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2023-09-11",
    requestDate: "2027-03-04",
    resignationDate: "2027-03-04",
    proposedLastWorkingDay: "2027-06-04",
    reason: "Career Growth",
    comments: "I have accepted a senior QA role at another organisation and would like to serve my notice period.",
    documents: [RESIGNATION_LETTER, SUPPORTING_DOCUMENT],
    status: "Offboarded",
  },
  {
    id: "off-006",
    employeeId: "ZeAI1067",
    employeeName: "Neha Kapoor",
    domain: "Engineering",
    role: "Backend Developer",
    reportsTo: "Maya Chen - ZeAI002",
    dateOfJoining: "2024-08-12",
    requestDate: "2027-01-15",
    resignationDate: "2027-01-15",
    proposedLastWorkingDay: "2027-04-15",
    reason: "Other",
    comments: "I would like to pursue an opportunity outside of software development.",
    documents: [RESIGNATION_LETTER],
    status: "Notice Period",
  },
  {
    id: "off-007",
    employeeId: "ZeAI1071",
    employeeName: "Daniel Foster",
    domain: "Product",
    role: "Product Manager",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2022-05-23",
    requestDate: "2027-01-20",
    resignationDate: "2027-01-20",
    proposedLastWorkingDay: "2027-04-20",
    reason: "Career Growth",
    comments: "I am moving into a leadership position that is not available within the current product team.",
    documents: [RESIGNATION_LETTER],
    status: "Offboarded",
  },
  {
    id: "off-008",
    employeeId: "ZeAI1083",
    employeeName: "Meera Iyer",
    domain: "Resource & Development",
    role: "Tech Trainee",
    reportsTo: "Maya Chen - ZeAI002",
    dateOfJoining: "2026-07-01",
    requestDate: "2027-02-02",
    resignationDate: "2027-02-02",
    proposedLastWorkingDay: "2027-05-02",
    reason: "Higher Studies",
    comments: "I would like to leave to prepare for competitive entrance examinations.",
    documents: [RESIGNATION_LETTER],
    status: "Revoked",
  },
  {
    id: "off-009",
    employeeId: "ZeAI1090",
    employeeName: "Tom Hughes",
    domain: "DevOps",
    role: "DevOps Engineer",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2023-02-13",
    requestDate: "2027-02-12",
    resignationDate: "2027-02-12",
    proposedLastWorkingDay: "2027-05-12",
    reason: "Relocation",
    comments: "I am relocating to a different city and cannot continue with the current on-site schedule.",
    documents: [RESIGNATION_LETTER, SUPPORTING_DOCUMENT],
    status: "Notice Period",
  },
  {
    id: "off-010",
    employeeId: "ZeAI1102",
    employeeName: "Priya Nair",
    domain: "Marketing",
    role: "Content Strategist",
    reportsTo: "Gray Williams - ZeAI004",
    dateOfJoining: "2024-10-07",
    requestDate: "2027-02-25",
    resignationDate: "2027-02-25",
    proposedLastWorkingDay: "2027-05-25",
    reason: "Personal Reasons",
    comments: "I would like to take a career break for family commitments.",
    documents: [RESIGNATION_LETTER],
    status: "Offboarded",
  },
];
