export type TeamAttendanceStatus = "Not Yet" | "Clocked" | "Leave";
export type FeedbackStatus = "Pending" | "Completed";
export type TeamDirectoryFilterKey = "project" | "attendance" | "feedback";

export interface TeamDirectoryEmployee {
  id: string;
  name: string;
  email: string;
  project: string;
  projectGroup: "ZeKA HRM" | "LabX" | "RevClass";
  projects: string[];
  casualLeaves: number;
  sickLeaves: number;
  reportsTo: string;
  attendance: TeamAttendanceStatus;
  feedback: FeedbackStatus;
  department: string;
  jobTitle: string;
  location: string;
  joined: string;
}

export interface TeamDirectoryFilters {
  project: string[];
  attendance: string;
  feedback: string;
}
export type TeamDirectorySortKey = keyof Pick<
  TeamDirectoryEmployee,
  | "name"
  | "project"
  | "casualLeaves"
  | "sickLeaves"
  | "reportsTo"
  | "attendance"
  | "feedback"
>;
