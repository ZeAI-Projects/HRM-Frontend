import { MOCK_TEAM_DIRECTORY } from "@/features/teamLead/data/mockTeamLeadData";
import type {
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";

const TEAM_MEMBERS = MOCK_TEAM_DIRECTORY.filter(
  (member) => member.isAssignedTeamMember,
);
const REQUEST_DATES = [
  "2026-07-20",
  "2026-07-18",
  "2026-07-12",
  "2026-03-04",
  "2026-02-08",
  "2026-01-20",
  "2026-01-18",
  "2025-12-27",
  "2025-12-15",
  "2025-11-01",
];
const TEAM_LEAD_STATES = [
  "Approved",
  "Approved",
  "Approved",
  "Approved",
  "Approved",
  "Rejected",
  "Rejected",
  "Pending",
  "Pending",
  "Pending",
] as const;
const HR_STATES = [
  "Pending",
  "Approved",
  "Approved",
  "Approved",
  "Pending",
  "Not sent",
  "Not sent",
  "Not sent",
  "Not sent",
  "Not sent",
] as const;
const REQUEST_TITLES = [
  "Personal appointment",
  "Family commitment",
  "Medical appointment",
  "Bank visit",
  "Early Log off",
  "Personal day",
  "Family care",
  "Rest and recovery",
  "Annual checkup",
  "Flu recovery",
];
const REQUEST_DESCRIPTIONS = [
  "Attend a personal appointment",
  "Attend a family commitment",
  "Doctor consultation",
  "Visit the bank",
  "Request to leave early",
  "Manage an urgent matter",
  "Provide care for a relative",
  "Time to rest and recover",
  "Annual health screening",
  "Medical rest and recovery",
];

function getRequestStatus(
  state: (typeof TEAM_LEAD_STATES)[number],
): EmployeeRequest["status"] {
  return state;
}

function createTeamRequests(kind: RequestKind): EmployeeRequest[] {
  return TEAM_LEAD_STATES.map((teamLeadApproval, index) => {
    const member = TEAM_MEMBERS[index % TEAM_MEMBERS.length];
    const date = REQUEST_DATES[index];
    const request: EmployeeRequest = {
      id: `team-${kind}-${index + 1}`,
      kind,
      title: REQUEST_TITLES[index],
      description:
        kind === "wfh"
          ? `${REQUEST_DESCRIPTIONS[index]} while working remotely.`
          : kind === "leave"
            ? `${REQUEST_DESCRIPTIONS[index]} during the requested leave.`
            : `${REQUEST_DESCRIPTIONS[index]} during work hours.`,
      projectName: member.projects[0] ?? "ZeKA HRM",
      startDate: date,
      endDate:
        kind === "permission" || index % 2 === 0
          ? date
          : REQUEST_DATES[Math.min(index + 1, REQUEST_DATES.length - 1)],
      contactNumber: `+91 98765 43${String(index).padStart(3, "0")}`,
      leaveType:
        kind === "leave" ? (index % 2 === 0 ? "Casual" : "Sick") : undefined,
      leaveDuration: "full",
      hours: kind === "permission" ? (index % 2 === 0 ? 1 : 1.5) : undefined,
      startTime: kind === "permission" ? "10:00" : undefined,
      endTime: kind === "permission" ? "11:30" : undefined,
      employeeName: member.name,
      employeeId: member.id,
      managerName: "Maya Chen",
      managerId: "ZeAI002",
      requestedOn: date,
      requestedTime: "09:15",
      teamLeadReviewedOn: teamLeadApproval === "Pending" ? undefined : date,
      status: getRequestStatus(teamLeadApproval),
      teamLeadApproval,
      hrApproval: kind === "permission" ? "Not sent" : HR_STATES[index],
    };

    return request;
  });
}

export const INITIAL_TEAM_REQUESTS: EmployeeRequest[] = [
  ...createTeamRequests("leave"),
  ...createTeamRequests("permission"),
  ...createTeamRequests("wfh"),
];
