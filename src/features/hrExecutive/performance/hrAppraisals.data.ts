export type HrAppraisalStatus = "Completed" | "In Progress" | "Pending";

export interface HrAppraisalRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  domain: string;
  appraisalType: HrAppraisalType;
  /** Revision percentage or the role promoted to. */
  appraisal: string;
  appraiser: string;
  status: HrAppraisalStatus;
  summary: string;
  documents?: HrAppraisalDocument[];
}

export type HrAppraisalType = "Salary Revision" | "Promotion";

export interface HrAppraisalDocument {
  name: string;
  size: number;
  file: File;
}

export const HR_APPRAISAL_STATUSES: HrAppraisalStatus[] = [
  "Completed",
  "In Progress",
  "Pending",
];

export const HR_APPRAISAL_TYPES: HrAppraisalType[] = [
  "Salary Revision",
  "Promotion",
];

export const HR_APPRAISERS = [
  "Gray Williams",
  "David Miller",
  "Alex Martin",
] as const;

export const HR_APPRAISAL_EMPLOYEES = [
  { id: "ZeAI002", name: "Maya Chen", domain: "Engineering" },
  { id: "ZeAI037", name: "Noah Patel", domain: "Human Resources" },
  { id: "ZeAI022", name: "Ava Kim", domain: "Finance" },
  { id: "ZeAI056", name: "Liam Carter", domain: "Marketing" },
  { id: "ZeAI081", name: "Sophia Reed", domain: "Engineering" },
  { id: "ZeAI094", name: "Ethan Brooks", domain: "Sales" },
  { id: "ZeAI103", name: "Isabella Rossi", domain: "Design" },
  { id: "ZeAI118", name: "Arjun Mehta", domain: "Engineering" },
  { id: "ZeAI125", name: "Olivia Turner", domain: "Operations" },
  { id: "ZeAI139", name: "Lucas Bennett", domain: "Finance" },
] as const;

const SUMMARIES = [
  "Consistently met project milestones and collaborated effectively across the team.",
  "Strong ownership of deliverables with steady improvement in quality over the period.",
  "Reliable contributor; would benefit from more proactive communication on blockers.",
  "Exceeded targets for the period and mentored new joiners effectively.",
];

/** Illustrative sample: 128 appraisals (76 completed, 34 pending, 18 in progress). */
const STATUS_POOL: HrAppraisalStatus[] = [
  ...Array<HrAppraisalStatus>(76).fill("Completed"),
  ...Array<HrAppraisalStatus>(34).fill("Pending"),
  ...Array<HrAppraisalStatus>(18).fill("In Progress"),
];

export const HR_APPRAISAL_RECORDS: HrAppraisalRecord[] = Array.from(
  { length: 128 },
  (_, index) => {
    const employee = HR_APPRAISAL_EMPLOYEES[index % HR_APPRAISAL_EMPLOYEES.length];
    return {
      id: `APR-${String(index + 1).padStart(4, "0")}`,
      employeeId: employee.id,
      employeeName: employee.name,
      domain: employee.domain,
      appraisalType: index % 4 === 3 ? "Promotion" : "Salary Revision",
      appraisal: index % 4 === 3 ? "Manager" : `${(index % 8) + 2}%`,
      appraiser: HR_APPRAISERS[0], // Gray Williams, the HR Manager the HR Executive reports to
      // 37 is coprime with 128, so this visits every pool entry exactly once.
      status: STATUS_POOL[(index * 37) % 128],
      summary: SUMMARIES[index % SUMMARIES.length],
    };
  },
);
