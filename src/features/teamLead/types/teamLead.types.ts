import type {
  AttendanceRangeKey,
  AttendanceSessionState,
  DashboardSnapshot,
} from "@/features/dashboard/types/dashboard.types";

export type TeamLeadDashboardTab = "personal" | "team";

export type ClockedInStatus = "Clocked" | "Not Yet" | "Leave";

export type FeedbackStatus = "Completed" | "Pending";

export type DirectoryRole =
  | "employee"
  | "team-lead"
  | "hr-executive"
  | "hr-manager";

export interface TeamAttendanceBar {
  label: string;
  presentCount: number;
}

export interface TeamAttendanceSeries {
  label: string;
  bars: TeamAttendanceBar[];
  maxValue: number;
  xAxisLabel: string;
}

export interface TeamAvailabilityDay {
  id: string;
  label: string;
  clockedIn: number;
  notClockedIn: number;
  onLeave: number;
}

export interface TeamUpdateItem {
  id: string;
  title: string;
  description: string;
  count: number;
  icon: "calendar" | "clock" | "home" | "chat";
  route: string;
}

export interface ResourcePerformanceKpis {
  productivity: number;
  quality: number;
  attendance: number;
  results: number;
}

export interface ResourceLeaveSummary {
  casualLeaveDays: number;
  sickLeaveDays: number;
}

export interface TeamMemberProfile {
  lastUpdated: string;
  identity: {
    name: string;
    employeeId: string;
    email: string;
    designation: string;
    status: string;
    phone: string;
    location: string;
    domain: string;
    joinedDate: string;
    department: string;
    manager: string;
    tenure: string;
    completion: number;
    employmentType: string;
  };
  performanceKpis: ResourcePerformanceKpis;
  leaveSummary: ResourceLeaveSummary;
  personal: {
    fullName: string;
    employeeId: string;
    workEmail: string;
    personalEmailDisplay: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    bloodGroup: string;
    maritalStatus: string;
    residentialAddress: string;
    permanentAddress: string;
    emergencyContacts: Array<{
      name: string;
      relationship: string;
      phone: string;
      email: string;
    }>;
  };
  education: {
    records: Array<{
      qualification: string;
      institution: string;
      specialization: string;
      year: string;
      status: string;
    }>;
    skillsByCategory: Array<{
      category: string;
      skills: string[];
    }>;
    certificationRecords: Array<{
      name: string;
      issuer: string;
      issued: string;
      expires: string;
    }>;
  };
  professional: {
    previousExperience: string;
    experience: Array<{
      company: string;
      title: string;
      employmentType: string;
      description: string;
      period: string;
      duration: string;
    }>;
  };
  documents: {
    items: Array<{
      name: string;
      format: string;
      size: string;
      uploaded: string;
      color: "red" | "blue" | "green" | "orange" | "purple";
    }>;
  };
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  initials: string;
  designation: string;
  department: string;
  role?: DirectoryRole;
  projects: string[];
  casualLeavesDays: number;
  sickLeavesDays: number;
  permissionHours: number;
  clockedStatus: ClockedInStatus;
  feedbackStatus: FeedbackStatus;
  isAssignedTeamMember: boolean;
  profile: TeamMemberProfile;
}

export interface TeamLeadDashboardSnapshot {
  personal: DashboardSnapshot;
  teamAttendanceRanges: Record<AttendanceRangeKey, TeamAttendanceSeries>;
  availabilityDays: TeamAvailabilityDay[];
  teamUpdates: TeamUpdateItem[];
}

export interface TeamLeadAttendanceUpdateResult {
  attendance: AttendanceSessionState;
}
