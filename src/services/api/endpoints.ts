import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { MOCK_ANNOUNCEMENTS } from "@/features/announcements/services/mockAnnouncementsData.js";
import {
  getDemoRoleConfig,
  hasHrWorkspace,
  HR_ROLE_WORK_INFO,
} from "@/features/authentication/roles";
import type {
  AuthSession,
  SignInPayload,
} from "@/features/authentication/types/auth.types";
import type {
  AttendanceRangeKey,
  AttendanceRangeStats,
  AttendanceSessionState,
  DashboardSnapshot,
  NotificationItem,
} from "@/features/dashboard/types/dashboard.types";
import type {
  CreateRequestPayload,
  EmployeeRequest,
  RequestKind,
  RequestStatus,
  ApprovalState,
} from "@/features/requests/types/request.types";
import type {
  OffboardingRequestPayload,
  OffboardingRequestReceipt,
  RevokeOffboardingResponse,
} from "@/features/offboarding/types/offboarding.types";
import { getPerformanceDashboard } from "@/features/performance/data/performanceDashboard.data";
import { PERFORMANCE_FEEDBACK_RECORDS } from "@/features/performance/data/performanceFeedback.data";
import type {
  PerformanceDashboardData,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";
import type { ApiEndpoint } from "@/types/api";
import { storageService } from "@/services/storage/localStorage";
import { MOCK_PAYROLL_SLIPS } from "@/features/payroll/services/mockPayrollData.js";

const STORAGE_KEYS = {
  AUTH: "zeka_auth_session",
  DASHBOARD_ATTENDANCE: "zeka_dashboard_attendance",
  NOTIFICATIONS: "zeka_notifications",
  EMPLOYEE_REQUESTS: "zeka_employee_requests",
} as const;

export const EMPLOYEE_REQUESTS_STORAGE_KEY = STORAGE_KEYS.EMPLOYEE_REQUESTS;

const INITIAL_ATTENDANCE: AttendanceSessionState = {
  status: "before",
  clockInTime: null,
  clockOutTime: null,
  breakMinutes: 0,
  todayMinutes: 0,
  weeklyMinutesBase: 1890, // 31h 30m (Mon-Thu from 05_Emp - Dashboard-Before-Check-In.svg)
  dailyAvgMinutesBase: 473, // 7h 53m
};

const RANGE_STATS: Record<AttendanceRangeKey, AttendanceRangeStats> = {
  "5d": {
    label: "Last 5 days",
    bars: [
      { label: "Mon, 02", hours: 7.7 },
      { label: "Tue, 03", hours: 7.8 },
      { label: "Wed, 04", hours: 8.2 },
      { label: "Thu, 05", hours: 7.8 },
      { label: "Fri, 06", hours: 0 },
    ],
    presentDays: 4,
    onLeaveDays: 2,
    absentDays: 0,
    leaveSummaryText: "2(1)",
    totalWorkdays: 6,
    onTimeClockIns: 3,
    onTimeTotal: 4,
    summaryNote: "Four workdays completed; today's clock-in is pending",
  },
  "3m": {
    label: "Last 3 months",
    bars: [
      { label: "October", hours: 8.0 },
      { label: "November", hours: 7.7 },
      { label: "December", hours: 7.8 },
    ],
    presentDays: 58,
    onLeaveDays: 2,
    absentDays: 0,
    leaveSummaryText: "2(1)",
    totalWorkdays: 60,
    onTimeClockIns: 55,
    onTimeTotal: 60,
    summaryNote: "Consistent 96.7% attendance across the last 3 months",
  },
  "12m": {
    label: "Last 12 months (Jan–Dec 2026)",
    bars: [
      { label: "Jan", hours: 8.0 },
      { label: "Feb", hours: 7.9 },
      { label: "Mar", hours: 8.1 },
      { label: "Apr", hours: 7.8 },
      { label: "May", hours: 7.8 },
      { label: "Jun", hours: 7.9 },
      { label: "Jul", hours: 8.1 },
      { label: "Aug", hours: 8.0 },
      { label: "Sep", hours: 8.2 },
      { label: "Oct", hours: 7.9 },
      { label: "Nov", hours: 7.7 },
      { label: "Dec", hours: 7.8 },
    ],
    presentDays: 228,
    onLeaveDays: 10,
    absentDays: 2,
    leaveSummaryText: "10(2)",
    totalWorkdays: 240,
    onTimeClockIns: 219,
    onTimeTotal: 240,
    summaryNote: "Annual attendance summary · 228 active workdays recorded",
  },
};

function mockRequest(
  id: string,
  kind: RequestKind,
  title: string,
  description: string,
  startDate: string,
  endDate: string,
  options: {
    status?: RequestStatus;
    teamLeadApproval?: ApprovalState;
    hrApproval?: ApprovalState;
    leaveType?: string;
    leaveDuration?: "full" | "half";
    hours?: number;
    startTime?: string;
    endTime?: string;
    requestedOn?: string;
    requestedTime?: string;
    teamLeadReviewedOn?: string;
    hrReviewedOn?: string;
  } = {},
): EmployeeRequest {
  const sequence = Number(id.match(/\d+$/)?.[0] ?? 0);
  const projects = [
    "Project Phoenix",
    "People Experience",
    "HR Operations",
    "Customer Success",
    "Platform Engineering",
  ];
  const managers = [
    { name: "Maya Chen", id: "ZeAI002" },
    { name: "Arjun Patel", id: "ZeAI003" },
    { name: "Sofia Kim", id: "ZeAI004" },
    { name: "Daniel Reed", id: "ZeAI005" },
  ];
  const shiftDate = (date: string, days: number) => {
    const shifted = new Date(`${date}T00:00:00Z`);
    shifted.setUTCDate(shifted.getUTCDate() + days);
    return shifted.toISOString().slice(0, 10);
  };
  const requestedOn =
    options.requestedOn ?? shiftDate(startDate, -(2 + (sequence % 4)));
  const teamLeadReviewedOn =
    options.teamLeadReviewedOn ??
    (options.teamLeadApproval === "Approved" ||
    options.teamLeadApproval === "Rejected"
      ? shiftDate(requestedOn, 1 + (sequence % 2))
      : undefined);
  const hrReviewedOn =
    options.hrReviewedOn ??
    (options.hrApproval === "Approved" || options.hrApproval === "Rejected"
      ? shiftDate(teamLeadReviewedOn ?? requestedOn, 1)
      : undefined);
  const personIndex = Math.max(sequence, 1) - 1;
  const manager = managers[personIndex % managers.length];
  const requestedHour = 8 + (sequence % 4);
  const requestedMinute = String((sequence * 7) % 60).padStart(2, "0");

  return {
    id,
    kind,
    title,
    description,
    projectName: projects[personIndex % projects.length],
    startDate,
    endDate,
    contactNumber: `+91 98765 4321${personIndex % 10}`,
    employeeName: DEFAULT_EMPLOYEE.name,
    employeeId: DEFAULT_EMPLOYEE.id,
    managerName: manager.name,
    managerId: manager.id,
    requestedOn,
    requestedTime:
      options.requestedTime ??
      `${String(requestedHour).padStart(2, "0")}:${requestedMinute}`,
    ...(teamLeadReviewedOn ? { teamLeadReviewedOn } : {}),
    ...(hrReviewedOn ? { hrReviewedOn } : {}),
    status: options.status ?? "Pending",
    teamLeadApproval: options.teamLeadApproval ?? "Pending",
    hrApproval: options.hrApproval ?? "Not sent",
    ...(options.leaveType ? { leaveType: options.leaveType } : {}),
    ...(options.leaveDuration ? { leaveDuration: options.leaveDuration } : {}),
    ...(options.hours !== undefined ? { hours: options.hours } : {}),
    ...(options.startTime ? { startTime: options.startTime } : {}),
    ...(options.endTime ? { endTime: options.endTime } : {}),
  };
}

export const INITIAL_EMPLOYEE_REQUESTS: EmployeeRequest[] = [
  mockRequest(
    "leave-1",
    "leave",
    "Family function",
    "Attend a family celebration in hometown",
    "2026-07-20",
    "2026-07-22",
    {
      status: "Pending",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "leave-2",
    "leave",
    "Medical appointment",
    "Doctor visit for an annual check-up",
    "2026-06-08",
    "2026-06-08",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
      leaveType: "Sick",
    },
  ),
  mockRequest(
    "leave-3",
    "leave",
    "Personal day",
    "Manage an urgent personal matter",
    "2026-04-14",
    "2026-04-15",
    {
      status: "Rejected",
      teamLeadApproval: "Rejected",
      hrApproval: "Not sent",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "leave-4",
    "leave",
    "Rest and recovery",
    "Time to rest and recover",
    "2026-03-04",
    "2026-03-05",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
      leaveType: "Sick",
    },
  ),
  mockRequest(
    "leave-5",
    "leave",
    "Family visit",
    "Travel to visit family",
    "2026-02-16",
    "2026-02-18",
    {
      status: "Pending",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "leave-6",
    "leave",
    "Annual checkup",
    "Annual health screening",
    "2026-01-07",
    "2026-01-07",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
      leaveType: "Sick",
    },
  ),
  mockRequest(
    "leave-7",
    "leave",
    "Family care",
    "Provide care for a family member",
    "2026-12-19",
    "2026-12-20",
    {
      status: "Pending",
      teamLeadApproval: "Pending",
      hrApproval: "Not sent",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "leave-8",
    "leave",
    "Flu recovery",
    "Medical rest and recovery",
    "2026-11-02",
    "2026-11-03",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
      leaveType: "Sick",
    },
  ),
  mockRequest(
    "leave-9",
    "leave",
    "Personal event",
    "Attend a personal family ceremony",
    "2026-09-23",
    "2026-09-23",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "leave-10",
    "leave",
    "Medical follow-up",
    "Follow-up appointment with specialist",
    "2026-08-12",
    "2026-08-12",
    {
      status: "Pending",
      teamLeadApproval: "Pending",
      hrApproval: "Not sent",
      leaveType: "Sick",
    },
  ),
  mockRequest(
    "leave-lop",
    "leave",
    "Loss of Pay",
    "Leave beyond the available paid leave balance",
    "2026-12-21",
    "2026-12-23",
    {
      status: "Pending",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
      leaveType: "Casual",
    },
  ),
  mockRequest(
    "permission-1",
    "permission",
    "Personal appointment",
    "Attend a personal appointment",
    "2026-07-20",
    "2026-07-20",
    {
      hours: 2,
      startTime: "14:00",
      endTime: "16:00",
      status: "Pending",
      teamLeadApproval: "Pending",
    },
  ),
  mockRequest(
    "permission-2",
    "permission",
    "Family commitment",
    "Attend a family commitment",
    "2026-07-18",
    "2026-07-18",
    {
      hours: 2,
      startTime: "14:00",
      endTime: "16:00",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "permission-3",
    "permission",
    "Medical appointment",
    "Doctor consultation",
    "2026-07-12",
    "2026-07-12",
    {
      hours: 1,
      startTime: "09:30",
      endTime: "10:30",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "permission-4",
    "permission",
    "Bank visit",
    "Visit the bank for account services",
    "2026-03-04",
    "2026-03-04",
    {
      hours: 1,
      startTime: "09:30",
      endTime: "10:30",
      status: "Rejected",
      teamLeadApproval: "Rejected",
    },
  ),
  mockRequest(
    "permission-5",
    "permission",
    "Early log off",
    "Request to leave early for travel",
    "2026-02-20",
    "2026-02-20",
    {
      hours: 1,
      startTime: "16:00",
      endTime: "17:00",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "permission-6",
    "permission",
    "School appointment",
    "Attend a school appointment",
    "2026-02-10",
    "2026-02-10",
    {
      hours: 2,
      startTime: "09:00",
      endTime: "11:00",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "permission-7",
    "permission",
    "Home emergency",
    "Manage a home emergency",
    "2026-01-28",
    "2026-01-28",
    {
      hours: 1,
      startTime: "11:00",
      endTime: "12:00",
      status: "Pending",
      teamLeadApproval: "Pending",
    },
  ),
  mockRequest(
    "permission-8",
    "permission",
    "Relocation work",
    "Complete relocation formalities",
    "2026-01-16",
    "2026-01-16",
    {
      hours: 3,
      startTime: "10:00",
      endTime: "13:00",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "permission-9",
    "permission",
    "Document renewal",
    "Renew official documents",
    "2025-12-18",
    "2025-12-18",
    {
      hours: 1,
      startTime: "15:00",
      endTime: "16:00",
      status: "Rejected",
      teamLeadApproval: "Rejected",
    },
  ),
  mockRequest(
    "permission-10",
    "permission",
    "Health check",
    "Routine health check",
    "2025-12-05",
    "2025-12-05",
    {
      hours: 1,
      startTime: "09:00",
      endTime: "10:00",
      status: "Approved",
      teamLeadApproval: "Approved",
    },
  ),
  mockRequest(
    "wfh-1",
    "wfh",
    "Personal appointment",
    "Attend a personal appointment at home",
    "2026-07-20",
    "2026-07-20",
    {
      status: "Pending",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
    },
  ),
  mockRequest(
    "wfh-2",
    "wfh",
    "Family commitment",
    "Attend a family function in hometown",
    "2026-07-18",
    "2026-07-18",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
    },
  ),
  mockRequest(
    "wfh-3",
    "wfh",
    "Medical appointment",
    "Doctor consultation for a full medical check-up",
    "2026-07-12",
    "2026-07-12",
    {
      status: "Rejected",
      teamLeadApproval: "Rejected",
    },
  ),
  mockRequest(
    "wfh-4",
    "wfh",
    "Bank visit",
    "Visit the bank for account services",
    "2026-03-04",
    "2026-03-04",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
    },
  ),
  mockRequest(
    "wfh-5",
    "wfh",
    "Early log off",
    "Request to work remotely before a flight",
    "2026-02-20",
    "2026-02-20",
    {
      status: "Pending",
      teamLeadApproval: "Pending",
    },
  ),
  mockRequest(
    "wfh-6",
    "wfh",
    "Internet maintenance",
    "Work remotely during internet maintenance",
    "2026-02-10",
    "2026-02-10",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
    },
  ),
  mockRequest(
    "wfh-7",
    "wfh",
    "Home move",
    "Coordinate a home move",
    "2026-01-28",
    "2026-01-29",
    { status: "Pending", teamLeadApproval: "Approved", hrApproval: "Pending" },
  ),
  mockRequest(
    "wfh-8",
    "wfh",
    "Delivery setup",
    "Receive and set up home equipment",
    "2026-01-16",
    "2026-01-16",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
    },
  ),
  mockRequest(
    "wfh-9",
    "wfh",
    "Personal work",
    "Complete personal administrative work",
    "2025-12-18",
    "2025-12-18",
    {
      status: "Rejected",
      teamLeadApproval: "Rejected",
      hrApproval: "Not sent",
    },
  ),
  mockRequest(
    "wfh-10",
    "wfh",
    "Team workshop",
    "Attend a virtual team workshop",
    "2025-12-05",
    "2025-12-05",
    {
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Approved",
    },
  ),
];

for (let index = 11; index <= 89; index += 1) {
  const date = new Date(2026, 0, 1);
  date.setDate(date.getDate() + index);
  const dateText = date.toISOString().slice(0, 10);
  const status =
    index % 5 === 0 ? "Rejected" : index % 4 === 0 ? "Approved" : "Pending";
  INITIAL_EMPLOYEE_REQUESTS.push(
    mockRequest(
      `leave-${index}`,
      "leave",
      `Leave request ${index}`,
      [
        "Attending a family celebration and helping with arrangements.",
        "Taking time for a routine health screening.",
        "Managing a personal commitment that requires travel.",
        "Supporting a family member during recovery.",
        "Attending a scheduled appointment with a specialist.",
      ][index % 5],
      dateText,
      dateText,
      {
        status,
        teamLeadApproval:
          status === "Rejected"
            ? index % 2 === 0
              ? "Rejected"
              : "Approved"
            : status === "Approved"
              ? "Approved"
              : index % 3 === 0
                ? "Approved"
                : "Pending",
        hrApproval:
          status === "Approved"
            ? "Approved"
            : status === "Rejected"
              ? index % 2 === 0
                ? "Not sent"
                : "Rejected"
              : index % 3 === 0
                ? "Pending"
                : "Not sent",
        leaveType:
          index % 3 === 0 ? "Sick" : index % 2 === 0 ? "Earned" : "Casual",
      },
    ),
    mockRequest(
      `permission-${index}`,
      "permission",
      `Permission request ${index}`,
      [
        "Attend a scheduled medical consultation.",
        "Complete an urgent bank appointment.",
        "Take care of a family commitment.",
        "Renew identification documents during office hours.",
        "Attend a parent-teacher meeting.",
      ][index % 5],
      dateText,
      dateText,
      {
        hours: index % 3 === 0 ? 3 : index % 2 === 0 ? 2 : 1,
        startTime: `${String(9 + (index % 7)).padStart(2, "0")}:00`,
        endTime: `${String(9 + (index % 7) + (index % 3 === 0 ? 3 : index % 2 === 0 ? 2 : 1)).padStart(2, "0")}:00`,
        status,
        teamLeadApproval:
          status === "Rejected"
            ? "Rejected"
            : status === "Approved"
              ? "Approved"
              : "Pending",
      },
    ),
  );
}

export function formatNotificationDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function getRequiredNotificationRequest(
  id: string,
  kind: RequestKind,
): EmployeeRequest {
  const request = INITIAL_EMPLOYEE_REQUESTS.find(
    (item) => item.id === id && item.kind === kind,
  );
  if (!request) {
    throw new Error(`Notification mock references missing ${kind} request "${id}".`);
  }
  if (request.status !== "Approved") {
    throw new Error(`Notification mock request "${id}" is not approved.`);
  }
  return request;
}

const leaveApprovalRequest = getRequiredNotificationRequest("leave-2", "leave");
const permissionApprovalRequest = getRequiredNotificationRequest(
  "permission-2",
  "permission",
);
const wfhApprovalRequest = getRequiredNotificationRequest("wfh-2", "wfh");
const novemberFeedback = PERFORMANCE_FEEDBACK_RECORDS.find(
  (record) => record.month === "November 2026",
);
const octoberSalarySlip = MOCK_PAYROLL_SLIPS.find(
  (slip) => slip.id === "october-2026",
);

if (!novemberFeedback || !octoberSalarySlip) {
  throw new Error("Employee notification mock references missing feedback or payroll data.");
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: MOCK_ANNOUNCEMENTS[0].title,
    description: `${MOCK_ANNOUNCEMENTS[0].author} · ${MOCK_ANNOUNCEMENTS[0].department} update.`,
    time: formatNotificationDate(MOCK_ANNOUNCEMENTS[0].date),
    read: false,
    route: `${ROUTES.ANNOUNCEMENTS}/${MOCK_ANNOUNCEMENTS[0].id}`,
  },
  {
    id: "notif-2",
    title: "Leave approved",
    description: `${leaveApprovalRequest.title} (${leaveApprovalRequest.leaveType}) approved.`,
    time: formatNotificationDate(leaveApprovalRequest.startDate),
    read: false,
    route: `${ROUTES.LEAVES}/${encodeURIComponent(leaveApprovalRequest.id)}`,
  },
  {
    id: "notif-3",
    title: MOCK_ANNOUNCEMENTS[1].title,
    description: `${MOCK_ANNOUNCEMENTS[1].author} · Team event notice.`,
    time: formatNotificationDate(MOCK_ANNOUNCEMENTS[1].date),
    read: false,
    route: `${ROUTES.ANNOUNCEMENTS}/${MOCK_ANNOUNCEMENTS[1].id}`,
  },
  {
    id: "notif-4",
    title: `${octoberSalarySlip.month} salary slip · ${octoberSalarySlip.status}`,
    description: `Paid on ${octoberSalarySlip.payDate}.`,
    time: octoberSalarySlip.payDate,
    read: true,
    route: `${ROUTES.PAYROLL}?slipId=${encodeURIComponent(octoberSalarySlip.id)}`,
  },
  {
    id: "notif-5",
    title: "Permission approved",
    description: `${permissionApprovalRequest.title} (${permissionApprovalRequest.hours}h) approved.`,
    time: formatNotificationDate(permissionApprovalRequest.startDate),
    read: false,
    route: `${ROUTES.PERMISSIONS}/${encodeURIComponent(permissionApprovalRequest.id)}`,
  },
  {
    id: "notif-6",
    title: "Work from home approved",
    description: `${wfhApprovalRequest.title} request approved.`,
    time: formatNotificationDate(wfhApprovalRequest.startDate),
    read: false,
    route: `${ROUTES.WFH}/${encodeURIComponent(wfhApprovalRequest.id)}`,
  },
  {
    id: "notif-7",
    title: "Performance feedback updated",
    description: `${novemberFeedback.month} · TL review ${novemberFeedback.teamLead.status.toLowerCase()}.`,
    time: novemberFeedback.month,
    read: false,
    route: `${ROUTES.PERFORMANCE}?feedbackMonth=${encodeURIComponent(novemberFeedback.month)}`,
  },
];

function getEmployeeNotifications(): NotificationItem[] {
  const rawStored = storageService.get<unknown>(STORAGE_KEYS.NOTIFICATIONS, []);
  const storedNotifications = Array.isArray(rawStored) ? rawStored : [];
  const storedById = new Map(
    storedNotifications
      .filter(
        (item): item is NotificationItem =>
          Boolean(item && typeof item === "object" && "id" in item),
      )
      .map((notification) => [notification.id, notification]),
  );
  const notifications = INITIAL_NOTIFICATIONS.map((notification) => ({
    ...notification,
    read: storedById.get(notification.id)?.read ?? notification.read,
  }));
  storageService.set(STORAGE_KEYS.NOTIFICATIONS, notifications);
  return notifications;
}

function getEmployeeRequests(): EmployeeRequest[] {
  return storageService.get<EmployeeRequest[]>(
    STORAGE_KEYS.EMPLOYEE_REQUESTS,
    INITIAL_EMPLOYEE_REQUESTS,
  );
}

export function formatAnnouncementDisplayDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

interface TeamBirthdayMockRecord {
  id: string;
  initials: string;
  name: string;
  roleDept: string;
  birthMonth: number;
  birthDay: number;
  message: string;
  subMessage: string;
}

function getTeamBirthdayMockRecords(
  referenceDate = new Date(),
): TeamBirthdayMockRecord[] {
  const todayMonth = referenceDate.getMonth() + 1;
  const todayDay = referenceDate.getDate();

  return [
    {
      id: "bday-1",
      initials: "RK",
      name: "Rahul Kumar",
      roleDept: "Finance Associate · Finance",
      birthMonth: todayMonth,
      birthDay: todayDay,
      message: "Happy Birthday, Rahul!",
      subMessage: "Have a wonderful birthday and a great year ahead.",
    },
    {
      id: "bday-2",
      initials: "PN",
      name: "Priya Nair",
      roleDept: "HR Specialist · Human Resources",
      birthMonth: todayMonth,
      birthDay: todayDay,
      message: "Happy Birthday, Priya!",
      subMessage: "Wishing you continued success and happiness.",
    },
    {
      id: "bday-3",
      initials: "AS",
      name: "Aarav Sharma",
      roleDept: "Senior Product Designer · Design",
      birthMonth: todayMonth,
      birthDay: todayDay,
      message: "Happy Birthday, Aarav!",
      subMessage: "Cheers to another inspiring year ahead.",
    },
    {
      // Non-today birthday remains excluded by today's date filter
      id: "bday-4",
      initials: "MK",
      name: "Meera Krishnan",
      roleDept: "QA Engineer · Quality Assurance",
      birthMonth: 12,
      birthDay: todayDay === 25 ? 26 : 25,
      message: "Happy Birthday, Meera!",
      subMessage: "Wishing you joy and success ahead.",
    },
  ];
}

export function getTodaysTeamBirthdays(referenceDate = new Date()) {
  const month = referenceDate.getMonth() + 1;
  const day = referenceDate.getDate();
  const monthShort = referenceDate
    .toLocaleString("en-US", { month: "short" })
    .toUpperCase();

  return getTeamBirthdayMockRecords(referenceDate)
    .filter((entry) => entry.birthMonth === month && entry.birthDay === day)
    .map((entry) => ({
      id: entry.id,
      initials: entry.initials,
      name: entry.name,
      roleDept: entry.roleDept,
      dateLabel: `TODAY · ${monthShort} ${String(entry.birthDay).padStart(2, "0")}`,
      message: entry.message,
      subMessage: entry.subMessage,
    }));
}

function calculateClockOutTime(clockInTime: string, workedMinutes: number): string {
  const match = clockInTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let startMinutes = 9 * 60;
  if (match) {
    let hours = Number(match[1]) % 12;
    const mins = Number(match[2]);
    if (match[3].toUpperCase() === "PM") {
      hours += 12;
    }
    startMinutes = hours * 60 + mins;
  }
  const totalMinutes = (startMinutes + workedMinutes) % (24 * 60);
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

function buildDashboardSnapshot(): DashboardSnapshot {
  const attendance = storageService.get<AttendanceSessionState>(
    STORAGE_KEYS.DASHBOARD_ATTENDANCE,
    INITIAL_ATTENDANCE,
  );
  const notifications = getEmployeeNotifications();

  // Clone range stats and sync today's bar + summary when user has clocked in/out
  const ranges: Record<AttendanceRangeKey, AttendanceRangeStats> = {
    "5d": {
      ...RANGE_STATS["5d"],
      bars: RANGE_STATS["5d"].bars.map((b, idx) =>
        idx === 4
          ? { ...b, hours: Number((attendance.todayMinutes / 60).toFixed(1)) }
          : { ...b },
      ),
      presentDays: attendance.status === "before" ? 4 : 5,
      totalWorkdays: (attendance.status === "before" ? 4 : 5) + RANGE_STATS["5d"].onLeaveDays,
      onTimeClockIns: attendance.status === "before" ? 3 : 4,
      onTimeTotal: attendance.status === "before" ? 4 : 5,
      summaryNote:
        attendance.status === "before"
          ? "Four workdays completed; today's clock-in is pending"
          : "Attendance data updates as records are submitted",
    },
    "3m": {
      ...RANGE_STATS["3m"],
      bars: RANGE_STATS["3m"].bars.map((b) => ({ ...b })),
    },
    "12m": {
      ...RANGE_STATS["12m"],
      bars: RANGE_STATS["12m"].bars.map((b) => ({ ...b })),
    },
  };

  const sessionUser = storageService.get<AuthSession | null>(
    STORAGE_KEYS.AUTH,
    null,
  )?.user;

  return {
    employee: sessionUser
      ? {
          ...DEFAULT_EMPLOYEE,
          id: sessionUser.id,
          name: sessionUser.name,
          initials: sessionUser.initials,
          email: sessionUser.email,
          role: sessionUser.role,
        }
      : { ...DEFAULT_EMPLOYEE },
    snapshotDateLabel:
      "Here's your work snapshot for Friday, 06 November 2026.",
    attendance,
    kpis: {
      workingDaysLeft: 16,
      workingDaysNote: "Total days left in November",
      leavesAvailable: 6,
      leavesNote: "Total available leaves for this year",
      permissionHoursLeft: 3.5,
      permissionNote: "Total left from the monthly allowance",
      hoursClockedNote: "Total so far this month",
    },
    ranges,
    announcements: MOCK_ANNOUNCEMENTS.map((announcement) => ({
      id: announcement.id,
      title: `${announcement.title} · ${announcement.author}`,
      summary: announcement.description,
      date: formatAnnouncementDisplayDate(announcement.date),
    })),
    upcomingHolidays: [
      {
        id: "hol-1",
        month: "DEC",
        day: "25",
        name: "Christmas",
        weekday: "Friday",
        type: "Public",
      },
      {
        id: "hol-2",
        month: "JAN",
        day: "1",
        name: "New Year",
        weekday: "Saturday",
        type: "Public",
      },
    ],
    teamBirthdays: getTodaysTeamBirthdays(),
    notifications,
  };
}

export const API_ENDPOINTS = {
  auth: {
    signIn: {
      path: "/auth/sso/login",
      method: "POST",
      mockResponse: (payload: SignInPayload): AuthSession => {
        const roleConfig = getDemoRoleConfig(payload?.role);
        const session: AuthSession = {
          isAuthenticated: true,
          user: { ...roleConfig.user },
          signedInAt: new Date().toISOString(),
        };
        storageService.set(STORAGE_KEYS.AUTH, session);
        return session;
      },
    } satisfies ApiEndpoint<SignInPayload, AuthSession>,

    signOut: {
      path: "/auth/logout",
      method: "POST",
      mockResponse: (): { success: boolean } => {
        storageService.remove(STORAGE_KEYS.AUTH);
        return { success: true };
      },
    } satisfies ApiEndpoint<void, { success: boolean }>,
  },

  dashboard: {
    getSnapshot: {
      path: "/dashboard/snapshot",
      method: "GET",
      mockResponse: (): DashboardSnapshot => buildDashboardSnapshot(),
    } satisfies ApiEndpoint<void, DashboardSnapshot>,

    clockIn: {
      path: "/dashboard/attendance/clock-in",
      method: "POST",
      mockResponse: (): AttendanceSessionState => {
        const current = storageService.get<AttendanceSessionState>(
          STORAGE_KEYS.DASHBOARD_ATTENDANCE,
          INITIAL_ATTENDANCE,
        );
        const next: AttendanceSessionState = {
          ...current,
          status: "checked-in",
          clockInTime: "09:00 AM",
          clockOutTime: null,
          todayMinutes: 402, // 6h 42m matching 06_Emp - Dashboard.svg
          breakMinutes: 0,
        };
        storageService.set(STORAGE_KEYS.DASHBOARD_ATTENDANCE, next);
        return next;
      },
    } satisfies ApiEndpoint<void, AttendanceSessionState>,

    toggleBreak: {
      path: "/dashboard/attendance/break",
      method: "POST",
      mockResponse: (): AttendanceSessionState => {
        const current = storageService.get<AttendanceSessionState>(
          STORAGE_KEYS.DASHBOARD_ATTENDANCE,
          INITIAL_ATTENDANCE,
        );
        const enteringBreak = current.status === "checked-in";
        const next: AttendanceSessionState = {
          ...current,
          status: enteringBreak ? "on-break" : "checked-in",
          breakMinutes: enteringBreak
            ? Math.max(current.breakMinutes, 10)
            : current.breakMinutes + 2,
          todayMinutes: enteringBreak ? current.todayMinutes : 462, // 7h 42m matching 07/08
        };
        storageService.set(STORAGE_KEYS.DASHBOARD_ATTENDANCE, next);
        return next;
      },
    } satisfies ApiEndpoint<void, AttendanceSessionState>,

    clockOut: {
      path: "/dashboard/attendance/clock-out",
      method: "POST",
      mockResponse: (): AttendanceSessionState => {
        const current = storageService.get<AttendanceSessionState>(
          STORAGE_KEYS.DASHBOARD_ATTENDANCE,
          INITIAL_ATTENDANCE,
        );
        const clockInTime = current.clockInTime ?? DEFAULT_EMPLOYEE.scheduledShift;
        const todayMinutes = 462; // 7h 42m configured in Work Schedule Insights
        const next: AttendanceSessionState = {
          ...current,
          status: "checked-out",
          clockInTime,
          clockOutTime: calculateClockOutTime(clockInTime, todayMinutes),
          todayMinutes,
          breakMinutes: Math.max(current.breakMinutes, 12),
        };
        storageService.set(STORAGE_KEYS.DASHBOARD_ATTENDANCE, next);
        return next;
      },
    } satisfies ApiEndpoint<void, AttendanceSessionState>,

    resetAttendanceDemo: {
      path: "/dashboard/attendance/reset",
      method: "POST",
      mockResponse: (): AttendanceSessionState => {
        storageService.set(
          STORAGE_KEYS.DASHBOARD_ATTENDANCE,
          INITIAL_ATTENDANCE,
        );
        storageService.set(
          STORAGE_KEYS.NOTIFICATIONS,
          INITIAL_NOTIFICATIONS.map((notification) => ({
            ...notification,
            read: false,
          })),
        );
        return INITIAL_ATTENDANCE;
      },
    } satisfies ApiEndpoint<void, AttendanceSessionState>,

    getNotifications: {
      path: "/dashboard/notifications",
      method: "GET",
      mockResponse: (): NotificationItem[] => getEmployeeNotifications(),
    } satisfies ApiEndpoint<void, NotificationItem[]>,

    markAllNotificationsRead: {
      path: "/dashboard/notifications/read-all",
      method: "PATCH",
      mockResponse: (): NotificationItem[] => {
        const list = getEmployeeNotifications();
        const updated = list.map((item) => ({ ...item, read: true }));
        storageService.set(STORAGE_KEYS.NOTIFICATIONS, updated);
        return updated;
      },
    } satisfies ApiEndpoint<void, NotificationItem[]>,

    markNotificationRead: {
      path: "/dashboard/notifications/read",
      method: "PATCH",
      mockResponse: (notificationId: string): NotificationItem[] => {
        const list = getEmployeeNotifications();
        const updated = list.map((item) =>
          item.id === notificationId ? { ...item, read: true } : item,
        );
        storageService.set(STORAGE_KEYS.NOTIFICATIONS, updated);
        return updated;
      },
    } satisfies ApiEndpoint<string, NotificationItem[]>,
  },

  requests: {
    getAll: {
      path: "/requests",
      method: "GET",
      mockResponse: (): EmployeeRequest[] => getEmployeeRequests(),
    } satisfies ApiEndpoint<void, EmployeeRequest[]>,

    create: {
      path: "/requests",
      method: "POST",
      mockResponse: (payload: CreateRequestPayload): EmployeeRequest => {
        const sessionUser = storageService.get<AuthSession | null>(
          STORAGE_KEYS.AUTH,
          null,
        )?.user;
        const isTeamLead = sessionUser?.demoRole === "team-lead";
        const isHrRole = hasHrWorkspace(sessionUser?.demoRole);
        const hrWorkInfo = sessionUser?.demoRole
          ? HR_ROLE_WORK_INFO[sessionUser.demoRole]
          : undefined;
        const managerName = isTeamLead
          ? "Gray Williams"
          : isHrRole && hrWorkInfo
            ? hrWorkInfo.reportsTo
            : "Maya Chen";
        const managerId = isTeamLead
          ? "ZeAI004"
          : sessionUser?.demoRole === "hr-executive"
            ? "ZeAI004"
            : sessionUser?.demoRole === "hr-manager"
              ? "ZeAI000"
              : "ZeAI002";
        const skipTlStage = isTeamLead || isHrRole;
        const request: EmployeeRequest = {
          ...payload,
          id: `request-${Date.now()}`,
          employeeName: sessionUser?.name ?? DEFAULT_EMPLOYEE.name,
          employeeId: sessionUser?.id ?? DEFAULT_EMPLOYEE.id,
          managerName,
          managerId,
          requestedOn: new Date().toISOString().slice(0, 10),
          status: "Pending",
          teamLeadApproval: skipTlStage ? "Approved" : "Pending",
          hrApproval: skipTlStage ? "Pending" : "Not sent",
        };
        storageService.set(STORAGE_KEYS.EMPLOYEE_REQUESTS, [
          request,
          ...getEmployeeRequests(),
        ]);
        return request;
      },
    } satisfies ApiEndpoint<CreateRequestPayload, EmployeeRequest>,
  },

  offboarding: {
    create: {
      path: "/offboarding/requests",
      method: "POST",
      mockResponse: (): OffboardingRequestReceipt => ({
        id: `offboarding-${Date.now()}`,
        status: "Pending approval",
        submittedOn: new Date().toISOString().slice(0, 10),
      }),
    } satisfies ApiEndpoint<
      OffboardingRequestPayload,
      OffboardingRequestReceipt
    >,

    revoke: {
      path: "/offboarding/requests/revoke",
      method: "PATCH",
      mockResponse: ({
        requestId,
      }: {
        requestId: string;
      }): RevokeOffboardingResponse => ({
        requestId,
        status: "Revoked",
      }),
    } satisfies ApiEndpoint<{ requestId: string }, RevokeOffboardingResponse>,
  },

  performance: {
    getDashboard: (period: PerformancePeriod) =>
      ({
        path: `/performance/dashboard?period=${period}`,
        method: "GET",
        mockResponse: (): PerformanceDashboardData =>
          getPerformanceDashboard(period),
      }) satisfies ApiEndpoint<void, PerformanceDashboardData>,
  },
} as const;
