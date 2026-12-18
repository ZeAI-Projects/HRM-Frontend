export const ROUTES = {
  ROOT: "/",
  LOGIN: "/login",
  LOGIN_ROLE: "/login/:role",
  DASHBOARD: "/dashboard",
  TEAM_LEAD_DASHBOARD: "/team-lead/dashboard",
  HR_EXECUTIVE_DASHBOARD: "/hr-executive/dashboard",
  HR_MANAGER_DASHBOARD: "/hr-manager/dashboard",
  SUPER_ADMIN_DASHBOARD: "/super-admin/dashboard",
  TEAM_DIRECTORY: "/team-directory",
  LEAVES: "/leaves",
  LEAVES_REQUEST: "/leaves/request",
  LEAVES_DETAIL: "/leaves/:requestId",
  PERMISSIONS: "/permissions",
  PERMISSIONS_REQUEST: "/permissions/request",
  PERMISSIONS_DETAIL: "/permissions/:requestId",
  WFH: "/wfh",
  WFH_REQUEST: "/wfh/request",
  WFH_DETAIL: "/wfh/:requestId",
  PERFORMANCE_DASHBOARD: "/performance/dashboard",
  PERFORMANCE: "/performance",
  APPRAISALS: "/appraisals",
  RECRUITMENT_IJP: "/recruitment/ijp",
  RECRUITMENT_REFERRALS: "/recruitment/referrals",
  RECRUITMENT_TRAINING: "/recruitment/training",
  RECRUITMENT_ONBOARDING: "/recruitment/onboarding",
  RECRUITMENT_PROBATION: "/recruitment/probation",
  RECRUITMENT_TRAINING_TEAM: "/recruitment/training/:programId/team",
  ANNOUNCEMENTS: "/announcements",
  PAYROLL: "/payroll",
  POLICIES: "/policies",
  HOLIDAYS: "/holidays",
  CONFIGURATIONS: "/configurations",
  CONFIGURATIONS_ANNOUNCEMENTS: "/configurations/announcements",
  CONFIGURATIONS_FINANCE_PAYROLL: "/configurations/finance-payroll",
  CONFIGURATIONS_POLICIES: "/configurations/policies",
  CONFIGURATIONS_SHIFTS: "/configurations/shifts",
  CONFIGURATIONS_HOLIDAYS: "/configurations/holidays",
  CONFIGURATIONS_ACTIVITY_MONITORING: "/configurations/activity-monitoring",
  CONFIGURATIONS_MANAGE_FIELDS: "/configurations/manage-fields",
  OFFBOARDING: "/offboarding",
  OFFBOARDING_TEAM_REQUEST: "/offboarding/team/:requestId",
  PROFILE: "/profile",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** HR Executive: team status view for one training programme. */
export const trainingTeamPath = (programId: string) =>
  `/recruitment/training/${encodeURIComponent(programId)}/team`;

/** HR Manager: review one team member's offboarding request. */
export const teamOffboardingRequestPath = (requestId: string) =>
  `/offboarding/team/${encodeURIComponent(requestId)}`;
