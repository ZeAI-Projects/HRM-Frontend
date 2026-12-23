import { ROUTES } from "@/constants/routes";
import { MOCK_ANNOUNCEMENTS } from "@/features/announcements/services/mockAnnouncementsData.js";
import { getDemoRoleConfig } from "@/features/authentication/roles";
import { MOCK_PAYROLL_SLIPS } from "@/features/payroll/services/mockPayrollData.js";
import type { EmployeeRequest, RequestKind } from "@/features/requests/types/request.types";
import {
  formatAnnouncementDisplayDate,
  formatNotificationDate,
  getTodaysTeamBirthdays,
  INITIAL_EMPLOYEE_REQUESTS,
} from "@/services/api/endpoints";
import type {
  AttendanceRangeKey,
  AttendanceRangeStats,
  AttendanceSessionState,
  DashboardSnapshot,
  NotificationItem,
} from "@/features/dashboard/types/dashboard.types";
import type {
  ClockedInStatus,
  DirectoryRole,
  FeedbackStatus,
  TeamAttendanceSeries,
  TeamAvailabilityDay,
  TeamMemberProfile,
  TeamMemberRecord,
  TeamUpdateItem,
} from "@/features/teamLead/types/teamLead.types";

export const TEAM_PROJECTS = [
  "LabX",
  "ZeKA HRM",
  "RevClass",
  "Project alpha",
] as const;

export const INITIAL_TL_ATTENDANCE: AttendanceSessionState = {
  status: "before",
  clockInTime: null,
  clockOutTime: null,
  breakMinutes: 0,
  todayMinutes: 0,
  weeklyMinutesBase: 1890, // 31h 30m before check-in (5_TL)
  dailyAvgMinutesBase: 473, // 7h 53m
};

const FIVE_DAY_HOURS = [7.7, 7.8, 8.2, 7.8, 0];
const THREE_MONTH_HOURS = [8.0, 7.7, 7.8];
const YEAR_HOURS = [8.0, 7.9, 8.1, 7.8, 7.8, 7.9, 8.1, 8.0, 8.2, 7.9, 7.7, 7.8];
const DAY_PRESENT_COUNTS = [8, 10, 7, 11, 9];
const MONTH_PRESENT_COUNTS = [11, 10, 9, 11, 10, 12, 9, 10, 11, 10, 9, 11];

function lastDays(count: number, anchor: Date): Date[] {
  const today = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate(),
  );
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - count + index + 1);
    return date;
  });
}

function lastMonths(count: number, anchor: Date): Date[] {
  return Array.from({ length: count }, (_, index) =>
    new Date(anchor.getFullYear(), anchor.getMonth() - count + index + 1, 1),
  );
}

function dayLabel(date: Date): string {
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const day = date.toLocaleDateString("en-US", { day: "2-digit" });
  return `${weekday} ${day}`;
}

function monthLabel(date: Date, options: Intl.DateTimeFormatOptions): string {
  return date.toLocaleDateString("en-US", options);
}

function monthRangeLabel(count: number, months: Date[]): string {
  const first = months[0];
  const last = months[months.length - 1];
  if (!first || !last) return `Last ${count} months`;

  const firstLabel = monthLabel(first, { month: "short", year: "numeric" });
  const lastLabel = monthLabel(last, { month: "short", year: "numeric" });
  return `Last ${count} months (${firstLabel}–${lastLabel})`;
}

function getTlPersonalRangeStats(anchor: Date): Record<AttendanceRangeKey, AttendanceRangeStats> {
  const days = lastDays(5, anchor);
  const threeMonths = lastMonths(3, anchor);
  const twelveMonths = lastMonths(12, anchor);

  return {
    "5d": {
      label: "Last 5 days",
      bars: days.map((date, index) => ({
        label: dayLabel(date),
        hours: FIVE_DAY_HOURS[index],
      })),
      presentDays: 4,
      onLeaveDays: 2,
      absentDays: 0,
      leaveSummaryText: "2(1)",
      totalWorkdays: 6,
      onTimeClockIns: 3,
      onTimeTotal: 4,
      summaryNote: "Four workdays completed; today's clock-in is pending.",
    },
    "3m": {
      label: monthRangeLabel(3, threeMonths),
      bars: threeMonths.map((date, index) => ({
        label: monthLabel(date, { month: "long" }),
        hours: THREE_MONTH_HOURS[index],
      })),
      presentDays: 58,
      onLeaveDays: 2,
      absentDays: 0,
      leaveSummaryText: "2(1)",
      totalWorkdays: 60,
      onTimeClockIns: 56,
      onTimeTotal: 60,
      summaryNote: "Attendance across the last 3 months, including this month.",
    },
    "12m": {
      label: monthRangeLabel(12, twelveMonths),
      bars: twelveMonths.map((date, index) => ({
        label: monthLabel(date, { month: "short" }),
        hours: YEAR_HOURS[index],
      })),
      presentDays: 228,
      onLeaveDays: 10,
      absentDays: 2,
      leaveSummaryText: "10(2)",
      totalWorkdays: 240,
      onTimeClockIns: 222,
      onTimeTotal: 240,
      summaryNote: "Annual attendance summary · 228 active workdays recorded",
    },
  };
}

function getRequiredTlRequest(id: string, kind: RequestKind): EmployeeRequest {
  const request = INITIAL_EMPLOYEE_REQUESTS.find(
    (item) => item.id === id && item.kind === kind && item.status === "Approved",
  );
  if (!request) {
    throw new Error(`Team Lead notification mock references missing approved ${kind} request "${id}".`);
  }
  return request;
}

const tlLeaveApprovedRequest = getRequiredTlRequest("leave-2", "leave");
const tlPermissionApprovedRequest = getRequiredTlRequest("permission-2", "permission");
const tlWfhApprovedRequest = getRequiredTlRequest("wfh-4", "wfh");
const tlOctoberSalarySlip = MOCK_PAYROLL_SLIPS.find(
  (slip) => slip.id === "october-2026" && slip.status === "Paid",
);

if (!tlOctoberSalarySlip) {
  throw new Error("Team Lead notification mock references missing paid October 2026 payroll slip.");
}

export const INITIAL_TL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "tl-n1",
    title: "Leave Request Approved",
    description: "Arjun Nair · Personal appointment approved.",
    time: "20 Jul 2026",
    read: false,
    route: `${ROUTES.LEAVES}/team-leave-1`,
    isTeamRequest: true,
  },
  {
    id: "tl-n2",
    title: MOCK_ANNOUNCEMENTS[0].title,
    description: `${MOCK_ANNOUNCEMENTS[0].author} · ${MOCK_ANNOUNCEMENTS[0].department} update.`,
    time: formatNotificationDate(MOCK_ANNOUNCEMENTS[0].date),
    read: false,
    route: `${ROUTES.ANNOUNCEMENTS}/${MOCK_ANNOUNCEMENTS[0].id}`,
  },
  {
    id: "tl-n3",
    title: "Leave approved",
    description: `${tlLeaveApprovedRequest.title} (${tlLeaveApprovedRequest.leaveType}) approved.`,
    time: formatNotificationDate(tlLeaveApprovedRequest.startDate),
    read: false,
    route: `${ROUTES.LEAVES}/${encodeURIComponent(tlLeaveApprovedRequest.id)}`,
  },
  {
    id: "tl-n4",
    title: MOCK_ANNOUNCEMENTS[1].title,
    description: `${MOCK_ANNOUNCEMENTS[1].author} · Team event notice.`,
    time: formatNotificationDate(MOCK_ANNOUNCEMENTS[1].date),
    read: false,
    route: `${ROUTES.ANNOUNCEMENTS}/${MOCK_ANNOUNCEMENTS[1].id}`,
  },
  {
    id: "tl-n5",
    title: "Payslip Available",
    description: `${tlOctoberSalarySlip.month} salary slip · ${tlOctoberSalarySlip.status}.`,
    time: tlOctoberSalarySlip.payDate,
    read: false,
    route: `${ROUTES.PAYROLL}?slipId=${encodeURIComponent(tlOctoberSalarySlip.id)}`,
  },
  {
    id: "tl-n6",
    title: "Permission approved",
    description: `${tlPermissionApprovedRequest.title} (${tlPermissionApprovedRequest.hours}h) approved.`,
    time: formatNotificationDate(tlPermissionApprovedRequest.startDate),
    read: false,
    route: `${ROUTES.PERMISSIONS}/${encodeURIComponent(tlPermissionApprovedRequest.id)}`,
  },
  {
    id: "tl-n7",
    title: "Work from home approved",
    description: `${tlWfhApprovedRequest.title} request approved.`,
    time: formatNotificationDate(tlWfhApprovedRequest.startDate),
    read: false,
    route: `${ROUTES.WFH}/${encodeURIComponent(tlWfhApprovedRequest.id)}`,
  },
  {
    id: "tl-n8",
    title: "WFH Review Pending",
    description: "Devika Nair · Rest and recovery awaiting approval.",
    time: "27 Dec 2025",
    read: false,
    route: `${ROUTES.WFH}/team-wfh-8`,
    isTeamRequest: true,
  },
  {
    id: "tl-n9",
    title: "Feedback Cycle Reminder",
    description: "5 team feedback entries awaiting completion.",
    time: "2 Nov 2026",
    read: false,
    route: `${ROUTES.PERFORMANCE}?tab=team`,
  },
  {
    id: "tl-n10",
    title: "New Policy Published",
    description: "Updated workplace leave guidelines available.",
    time: "1 Nov 2026",
    read: false,
    route: ROUTES.POLICIES,
  },
];

export function buildTlPersonalRanges(
  attendance: AttendanceSessionState,
  anchor: Date = new Date(),
): Record<AttendanceRangeKey, AttendanceRangeStats> {
  const todayHours = Number((attendance.todayMinutes / 60).toFixed(1));
  const personalRangeStats = getTlPersonalRangeStats(anchor);
  const fiveDay = personalRangeStats["5d"];
  const isDone =
    attendance.status === "checked-out" ||
    attendance.status === "checked-in" ||
    attendance.status === "on-break";

  return {
    ...personalRangeStats,
    "5d": {
      ...fiveDay,
      bars: fiveDay.bars.map((bar, idx) =>
        idx === fiveDay.bars.length - 1 ? { ...bar, hours: todayHours } : bar,
      ),
      presentDays: isDone ? 5 : 4,
      totalWorkdays: (isDone ? 5 : 4) + fiveDay.onLeaveDays,
      onTimeClockIns: isDone ? 4 : 3,
      onTimeTotal: isDone ? 5 : 4,
      summaryNote: isDone
        ? "All five workdays logged for the week."
        : fiveDay.summaryNote,
    },
  };
}

export function buildTlPersonalSnapshot(
  attendance: AttendanceSessionState,
  notifications: NotificationItem[],
): DashboardSnapshot {
  const tlConfig = getDemoRoleConfig("team-lead");
  return {
    employee: {
      id: tlConfig.user.id,
      name: tlConfig.user.name,
      initials: tlConfig.user.initials,
      email: tlConfig.user.email,
      role: tlConfig.user.role,
      scheduledShift: "09:00 AM",
      shiftLabel: "Standard workday",
    },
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
    ranges: buildTlPersonalRanges(attendance),
    announcements: MOCK_ANNOUNCEMENTS.map((announcement) => ({
      id: announcement.id,
      title: `${announcement.title} · ${announcement.author}`,
      summary: announcement.description,
      date: formatAnnouncementDisplayDate(announcement.date),
    })),
    upcomingHolidays: [
      {
        id: "tl-hol-1",
        month: "DEC",
        day: "25",
        name: "Christmas",
        weekday: "Friday",
        type: "Public",
      },
      {
        id: "tl-hol-2",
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

export function buildTeamAttendanceRanges(
  anchor: Date = new Date(),
): Record<AttendanceRangeKey, TeamAttendanceSeries> {
  const days = lastDays(5, anchor);
  const threeMonths = lastMonths(3, anchor);
  const twelveMonths = lastMonths(12, anchor);

  return {
    "5d": {
      label: "Last 5 days",
      xAxisLabel: "Day",
      maxValue: 12,
      bars: days.map((date, index) => ({
        label: dayLabel(date),
        presentCount: DAY_PRESENT_COUNTS[index],
      })),
    },
    "3m": {
      label: monthRangeLabel(3, threeMonths),
      xAxisLabel: "Month",
      maxValue: 12,
      bars: threeMonths.map((date, index) => ({
        label: monthLabel(date, { month: "short" }),
        presentCount: MONTH_PRESENT_COUNTS[index],
      })),
    },
    "12m": {
      label: monthRangeLabel(12, twelveMonths),
      xAxisLabel: "Month",
      maxValue: 12,
      bars: twelveMonths.map((date, index) => ({
        label: monthLabel(date, { month: "short" }),
        presentCount: MONTH_PRESENT_COUNTS[index],
      })),
    },
  };
}

export const TEAM_ATTENDANCE_RANGES = buildTeamAttendanceRanges();

export const TEAM_AVAILABILITY_DAYS: TeamAvailabilityDay[] = [
  {
    id: "2026-11-06",
    label: "Friday, 06 November 2026",
    clockedIn: 9,
    notClockedIn: 1,
    onLeave: 2,
  },
  {
    id: "2026-11-05",
    label: "Thursday, 05 November 2026",
    clockedIn: 11,
    notClockedIn: 0,
    onLeave: 1,
  },
  {
    id: "2026-11-04",
    label: "Wednesday, 04 November 2026",
    clockedIn: 7,
    notClockedIn: 2,
    onLeave: 3,
  },
];

export const INITIAL_TEAM_UPDATES: TeamUpdateItem[] = [
  {
    id: "upd-leave",
    title: "Leave Approval Pending",
    description: "Leave requests awaiting approval.",
    count: 4,
    icon: "calendar",
    route: ROUTES.LEAVES,
  },
  {
    id: "upd-perm",
    title: "Permission Approval Pending",
    description: "Permission requests awaiting approval.",
    count: 4,
    icon: "clock",
    route: ROUTES.PERMISSIONS,
  },
  {
    id: "upd-wfh",
    title: "Work From Home Approval Pending",
    description: "WFH requests awaiting approval.",
    count: 2,
    icon: "home",
    route: ROUTES.WFH,
  },
  {
    id: "upd-feedback",
    title: "Feedback Pending",
    description: "Employee feedback awaiting completion.",
    count: 5,
    icon: "chat",
    route: `${ROUTES.PERFORMANCE}?tab=team`,
  },
];

interface MemberSeed {
  name: string;
  designation: string;
  department: string;
  domain: string;
  location: string;
  projects: string[];
  casualLeavesDays: number;
  sickLeavesDays: number;
  permissionHours: number;
  clockedStatus: ClockedInStatus;
  feedbackStatus: FeedbackStatus;
  isAssigned: boolean;
  role?: DirectoryRole;
  manager?: string;
}

const ASSIGNED_TEAM_SEEDS: MemberSeed[] = [
  {
    name: "Arjun Nair",
    designation: "Frontend Developer",
    department: "Engineering",
    domain: "Product Engineering",
    location: "Chennai, India",
    projects: ["ZeKA HRM", "LabX", "RevClass"],
    casualLeavesDays: 2,
    sickLeavesDays: 2,
    permissionHours: 2.5,
    clockedStatus: "Not Yet",
    feedbackStatus: "Pending",
    isAssigned: true,
  },
  {
    name: "Sneha Kulkarni",
    designation: "UI/UX Designer",
    department: "Design",
    domain: "Product Design",
    location: "Bengaluru, India",
    projects: ["ZeKA HRM", "LabX", "RevClass", "Project alpha"],
    casualLeavesDays: 1,
    sickLeavesDays: 2,
    permissionHours: 2,
    clockedStatus: "Clocked",
    feedbackStatus: "Pending",
    isAssigned: true,
  },
  {
    name: "Neha Kapoor",
    designation: "QA Engineer",
    department: "Quality Assurance",
    domain: "Platform Quality",
    location: "Pune, India",
    projects: ["ZeKA HRM", "LabX", "Project alpha"],
    casualLeavesDays: 5,
    sickLeavesDays: 2,
    permissionHours: 2.5,
    clockedStatus: "Clocked",
    feedbackStatus: "Pending",
    isAssigned: true,
  },
  {
    name: "Rohan Deshmukh",
    designation: "Software Engineer",
    department: "Engineering",
    domain: "Backend Services",
    location: "Hyderabad, India",
    projects: ["ZeKA HRM"],
    casualLeavesDays: 2,
    sickLeavesDays: 2,
    permissionHours: 3,
    clockedStatus: "Leave",
    feedbackStatus: "Pending",
    isAssigned: true,
  },
  {
    name: "Kavya Subramanian",
    designation: "Product Analyst",
    department: "Product",
    domain: "Core HR Suite",
    location: "Chennai, India",
    projects: ["ZeKA HRM", "RevClass"],
    casualLeavesDays: 0,
    sickLeavesDays: 2,
    permissionHours: 1,
    clockedStatus: "Clocked",
    feedbackStatus: "Pending",
    isAssigned: true,
  },
  {
    name: "Siddharth Rao",
    designation: "DevOps Engineer",
    department: "Infrastructure",
    domain: "Cloud Platform",
    location: "Bengaluru, India",
    projects: ["ZeKA HRM", "LabX", "RevClass"],
    casualLeavesDays: 2,
    sickLeavesDays: 2,
    permissionHours: 5,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Meera Krishnan",
    designation: "Business Analyst",
    department: "Operations",
    domain: "Enterprise Delivery",
    location: "Kochi, India",
    projects: ["ZeKA HRM"],
    casualLeavesDays: 1,
    sickLeavesDays: 2,
    permissionHours: 2,
    clockedStatus: "Leave",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Devansh Mehta",
    designation: "Senior React Developer",
    department: "Engineering",
    domain: "Frontend Architecture",
    location: "Mumbai, India",
    projects: ["ZeKA HRM", "LabX"],
    casualLeavesDays: 2,
    sickLeavesDays: 2,
    permissionHours: 1.5,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Ishita Chatterjee",
    designation: "Full Stack Developer",
    department: "Engineering",
    domain: "Product Engineering",
    location: "Kolkata, India",
    projects: ["LabX", "RevClass"],
    casualLeavesDays: 4,
    sickLeavesDays: 2,
    permissionHours: 0,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Pranav Joshi",
    designation: "Automation Test Lead",
    department: "Quality Assurance",
    domain: "Release Engineering",
    location: "Pune, India",
    projects: ["RevClass", "Project alpha"],
    casualLeavesDays: 3,
    sickLeavesDays: 2,
    permissionHours: 2,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Nandini Pillai",
    designation: "Technical Writer",
    department: "Product",
    domain: "Documentation & Enablement",
    location: "Chennai, India",
    projects: ["ZeKA HRM", "Project alpha"],
    casualLeavesDays: 2,
    sickLeavesDays: 1,
    permissionHours: 1.5,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
  {
    name: "Varun Malhotra",
    designation: "API Integration Specialist",
    department: "Engineering",
    domain: "Integrations",
    location: "Gurugram, India",
    projects: ["LabX", "Project alpha"],
    casualLeavesDays: 3,
    sickLeavesDays: 2,
    permissionHours: 1,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: true,
  },
];

const FIRST_NAMES = [
  "Aarav",
  "Diya",
  "Kabir",
  "Tanya",
  "Vikram",
  "Shruti",
  "Aditya",
  "Pooja",
  "Nikhil",
  "Ritu",
  "Harsh",
  "Lavanya",
  "Gaurav",
  "Swati",
  "Kunal",
  "Pallavi",
  "Manish",
  "Rhea",
  "Deepak",
  "Sonal",
];

const LAST_NAMES = [
  "Verma",
  "Iyer",
  "Patel",
  "Sharma",
  "Menon",
  "Bhatt",
  "Saxena",
  "Agarwal",
  "Kulkarni",
  "Rao",
  "Seth",
  "Choudhary",
  "Bansal",
  "Mishra",
  "Sinha",
  "Trivedi",
  "Jain",
  "Kapoor",
  "Srinivasan",
  "Sen",
];

const DESIGNATIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "QA Analyst",
  "Product Designer",
  "Data Analyst",
  "Systems Engineer",
  "Associate Consultant",
];

const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Quality Assurance",
  "Design",
  "Operations",
];

const LOCATIONS = [
  "Chennai, India",
  "Bengaluru, India",
  "Hyderabad, India",
  "Pune, India",
  "Mumbai, India",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatEmpId(index: number): string {
  return `ZeAI${String(index + 5).padStart(3, "0")}`;
}

function buildMemberProfile(
  id: string,
  seed: MemberSeed,
  index: number,
): TeamMemberProfile {
  const slug = seed.name.toLowerCase().replace(/[^a-z0-9]+/g, ".");
  const workEmail = `${slug}@zeaisoft.com`;
  const personalEmail = `${slug}@email.com`;
  const phoneSuffix = String(41000 + index * 137).slice(-5);
  const phone = `+91 98765 ${phoneSuffix}`;
  const emergencyName = `${seed.name.split(" ")[0]} Family`;
  const bloodGroups = ["O+", "A+", "B+", "AB+", "O-"];
  const joinedMonths = ["18 Feb 2022", "11 Jul 2023", "04 Mar 2024", "19 Sep 2021"];
  const degrees = [
    {
      qualification: "Bachelor of Technology (B.Tech)",
      institution: "Anna University, Chennai",
      specialization: "Computer Science & Engineering",
      year: "2020",
    },
    {
      qualification: "Master of Science (M.Sc)",
      institution: "University of Pune",
      specialization: "Software Systems",
      year: "2021",
    },
    {
      qualification: "Master of Business Administration (MBA)",
      institution: "Christ University, Bengaluru",
      specialization: "Human Resource & Operations",
      year: "2019",
    },
  ];
  const degree = degrees[index % degrees.length];

  return {
    lastUpdated: "12 Jun 2025",
    identity: {
      name: seed.name,
      employeeId: id,
      email: workEmail,
      designation: seed.designation,
      status: seed.clockedStatus === "Leave" ? "On Leave" : "Active",
      phone,
      location: seed.location,
      domain: seed.domain,
      joinedDate: joinedMonths[index % joinedMonths.length],
      department: seed.department,
      manager: seed.manager ?? "Maya Chen",
      tenure: index % 2 === 0 ? "3 years 4 mos" : "2 years 7 mos",
      completion: 88 + (index % 10),
      employmentType: "Full-time",
    },
    performanceKpis: {
      productivity: 86 + (index % 11),
      quality: 90 + (index % 8),
      attendance: 91 + (index % 8),
      results: 88 + (index % 10),
    },
    leaveSummary: {
      casualLeaveDays: seed.casualLeavesDays,
      sickLeaveDays: seed.sickLeavesDays,
    },
    personal: {
      fullName: seed.name,
      employeeId: id,
      workEmail,
      personalEmailDisplay: personalEmail,
      phone,
      dateOfBirth: "1996-05-18",
      gender: index % 2 === 0 ? "Male" : "Female",
      bloodGroup: bloodGroups[index % bloodGroups.length],
      maritalStatus: index % 3 === 0 ? "Married" : "Single",
      residentialAddress: `24, Lake View Road, Adyar, ${seed.location}`,
      permanentAddress: `24, Lake View Road, Adyar, ${seed.location}`,
      emergencyContacts: [
        {
          name: emergencyName,
          relationship: "Spouse",
          phone: `+91 98401 ${phoneSuffix}`,
          email: `emergency.${slug}@email.com`,
        },
      ],
    },
    education: {
      records: [
        {
          ...degree,
          status: "Completed",
        },
        {
          qualification: "Higher Secondary School",
          institution: "National Public School",
          specialization: "Mathematics & Computer Science",
          year: "2015",
          status: "Completed",
        },
      ],
      skillsByCategory: [
        {
          category: "Technical",
          skills: ["React", "TypeScript", "REST APIs"],
        },
        {
          category: "Soft Skills",
          skills: ["Communication", "Sprint Collaboration"],
        },
        {
          category: "Other",
          skills: seed.projects.slice(0, 2),
        },
      ],
      certificationRecords: [
        {
          name: "Agile Delivery Practitioner",
          issuer: "Scrum Alliance",
          issued: "Mar 2024",
          expires: "Expires Mar 2027",
        },
        {
          name: "Enterprise Security Fundamentals",
          issuer: "Coursera",
          issued: "Nov 2023",
          expires: "No expiry",
        },
      ],
    },
    professional: {
      previousExperience: "4 years 2 months",
      experience: [
        {
          company: "BrightCore Systems Pvt. Ltd.",
          title: seed.designation,
          employmentType: "Full-time",
          description: `Delivered production features across ${seed.projects.join(", ")} modules with cross-functional engineering squads.`,
          period: "10 Jan 2021 - 11 Feb 2023",
          duration: "2 years 1 month",
        },
        {
          company: "Nexa Digital Labs",
          title: "Associate Engineer",
          employmentType: "Full-time",
          description:
            "Built reusable interface modules, automated regression checks, and collaborated on sprint releases.",
          period: "01 Jun 2019 - 31 Dec 2020",
          duration: "1 year 7 months",
        },
      ],
    },
    documents: {
      items: [
        {
          name: "Resume",
          format: "PDF",
          size: "1.8 MB",
          uploaded: "12 Jun 2025",
          color: "red",
        },
        {
          name: "Aadhar Card",
          format: "PDF",
          size: "2.4 MB",
          uploaded: "04 Apr 2022",
          color: "blue",
        },
        {
          name: "PAN",
          format: "PDF",
          size: "820 KB",
          uploaded: "04 Apr 2022",
          color: "green",
        },
        {
          name: "Passport",
          format: "JPG",
          size: "1.1 MB",
          uploaded: "18 Feb 2022",
          color: "orange",
        },
        {
          name: "10th Mark Sheet",
          format: "PDF",
          size: "640 KB",
          uploaded: "18 Feb 2022",
          color: "purple",
        },
        {
          name: "12th Mark Sheet",
          format: "PDF",
          size: "740 KB",
          uploaded: "18 Feb 2022",
          color: "purple",
        },
      ],
    },
  };
}

function generateDirectoryMembers(): TeamMemberRecord[] {
  const totalEmployees = 90;
  const records: TeamMemberRecord[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < ASSIGNED_TEAM_SEEDS.length; i += 1) {
    const seed = ASSIGNED_TEAM_SEEDS[i];
    usedNames.add(seed.name);
    const id = formatEmpId(i);
    records.push({
      id,
      name: seed.name,
      initials: getInitials(seed.name),
      designation: seed.designation,
      department: seed.department,
      role: "employee",
      projects: seed.projects,
      casualLeavesDays: seed.casualLeavesDays,
      sickLeavesDays: seed.sickLeavesDays,
      permissionHours: seed.permissionHours,
      clockedStatus: seed.clockedStatus,
      feedbackStatus: seed.feedbackStatus,
      isAssignedTeamMember: true,
      profile: buildMemberProfile(id, seed, i),
    });
  }

  for (let i = ASSIGNED_TEAM_SEEDS.length; i < totalEmployees; i += 1) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3 + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length];
    let name = `${first} ${last}`;
    if (usedNames.has(name)) {
      name = `${first} ${last} ${String.fromCharCode(65 + (i % 6))}`;
    }
    usedNames.add(name);

    const projectSetCount = (i % 3) + 1;
    const baseProject = TEAM_PROJECTS[i % TEAM_PROJECTS.length];
    const extraProjects = TEAM_PROJECTS.filter((p) => p !== baseProject).slice(
      0,
      projectSetCount - 1,
    );
    const clockedPool: ClockedInStatus[] = [
      "Clocked",
      "Clocked",
      "Clocked",
      "Not Yet",
      "Leave",
    ];
    const role: DirectoryRole =
      i % 11 === 3 ? "team-lead" : i % 17 === 5 ? "hr-executive" : "employee";
    const seed: MemberSeed = {
      name,
      designation:
        role === "team-lead"
          ? "Team Lead"
          : role === "hr-executive"
            ? "HR Executive"
            : DESIGNATIONS[i % DESIGNATIONS.length],
      department:
        role === "hr-executive"
          ? "Human Resources"
          : DEPARTMENTS[i % DEPARTMENTS.length],
      domain: role === "hr-executive" ? "Human Resources" : "Product Delivery",
      role,
      location: LOCATIONS[i % LOCATIONS.length],
      // HR staff are not staffed on delivery projects.
      projects: role === "hr-executive" ? ["Human Resource"] : [baseProject, ...extraProjects],
      manager: role === "hr-executive" ? "Gray Williams" : undefined,
      casualLeavesDays: i % 5,
      sickLeavesDays: (i % 2) + 1,
      permissionHours: Number(((i % 6) * 0.5).toFixed(1)),
      clockedStatus: clockedPool[i % clockedPool.length],
      feedbackStatus: i % 4 === 0 ? "Pending" : "Completed",
      isAssigned: false,
    };
    const id = formatEmpId(i);
    records.push({
      id,
      name: seed.name,
      initials: getInitials(seed.name),
      designation: seed.designation,
      department: seed.department,
      role: seed.role ?? "employee",
      projects: seed.projects,
      casualLeavesDays: seed.casualLeavesDays,
      sickLeavesDays: seed.sickLeavesDays,
      permissionHours: seed.permissionHours,
      clockedStatus: seed.clockedStatus,
      feedbackStatus: seed.feedbackStatus,
      isAssignedTeamMember: false,
      profile: buildMemberProfile(id, seed, i),
    });
  }

  const hrManagerSeed: MemberSeed = {
    name: "Gray Williams",
    designation: "HR Manager",
    department: "Human Resources",
    domain: "Human Resources",
    location: "Chennai, India",
    projects: ["Human Resource"],
    casualLeavesDays: 1,
    sickLeavesDays: 1,
    permissionHours: 1,
    clockedStatus: "Clocked",
    feedbackStatus: "Completed",
    isAssigned: false,
    role: "hr-manager",
    manager: "Alex Martin",
  };
  records.push({
    id: "ZeAI004",
    name: hrManagerSeed.name,
    initials: getInitials(hrManagerSeed.name),
    designation: hrManagerSeed.designation,
    department: hrManagerSeed.department,
    role: "hr-manager",
    projects: hrManagerSeed.projects,
    casualLeavesDays: hrManagerSeed.casualLeavesDays,
    sickLeavesDays: hrManagerSeed.sickLeavesDays,
    permissionHours: hrManagerSeed.permissionHours,
    clockedStatus: hrManagerSeed.clockedStatus,
    feedbackStatus: hrManagerSeed.feedbackStatus,
    isAssignedTeamMember: false,
    profile: buildMemberProfile("ZeAI004", hrManagerSeed, totalEmployees),
  });

  return records;
}

export const MOCK_TEAM_DIRECTORY: TeamMemberRecord[] = generateDirectoryMembers();
