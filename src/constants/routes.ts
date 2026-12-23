export const ROUTES = {
  ROOT: "/",
  LOGIN: "/login",
  LOGIN_ROLE: "/login/:role",
  DASHBOARD: "/dashboard",
  TEAM_LEAD_DASHBOARD: "/team-lead/dashboard",
  TEAM_LEAD_DIRECTORY: "/team-lead/team-directory",
  TEAM_LEAD_RESOURCE_PROFILE: "/team-lead/team-directory/:memberId",
  TEAM_DIRECTORY: "/team-directory",
  HR_EXECUTIVE_DASHBOARD: "/hr-executive/dashboard",
  HR_MANAGER_DASHBOARD: "/hr-manager/dashboard",
  SUPER_ADMIN_DASHBOARD: "/super-admin/dashboard",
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
  RECRUITMENT_TRAINING_TEAM: "/recruitment/training/:programId/team",
  RECRUITMENT_ONBOARDING: "/recruitment/onboarding",
  RECRUITMENT_ONBOARDING_PROFILE: "/recruitment/onboarding/:memberId",
  RECRUITMENT_PROBATION: "/recruitment/probation",
  ANNOUNCEMENTS: "/announcements",
  ANNOUNCEMENTS_DETAIL: "/announcements/:announcementId",
  PAYROLL: "/payroll",
  POLICIES: "/policies",
  HOLIDAYS: "/holidays",
  CONFIGURATIONS: "/configurations",
  CONFIGURATIONS_ANNOUNCEMENTS: "/configurations/announcements",
  CONFIGURATIONS_FINANCE_PAYROLL: "/configurations/finance-payroll",
  CONFIGURATIONS_POLICIES: "/configurations/policies",
  CONFIGURATIONS_SHIFTS: "/configurations/shifts",
  CONFIGURATIONS_HOLIDAYS: "/configurations/holidays",
  CONFIGURATIONS_PROFILE_REQUESTS: "/configurations/profile-requests",
  CONFIGURATIONS_PROFILE_REQUEST_DETAIL: "/configurations/profile-requests/:requestId",
  CONFIGURATIONS_ACTIVITY_MONITORING: "/configurations/activity-monitoring",
  CONFIGURATIONS_MANAGE_FIELDS: "/configurations/manage-fields",
  CONFIGURATIONS_PROFILE_UPDATE: "/configurations/profile-update",
  OFFBOARDING: "/offboarding",
  OFFBOARDING_TEAM_REQUEST: "/offboarding/team/:requestId",
  PROFILE: "/profile",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export const trainingTeamPath = (programId: string) =>
  `/recruitment/training/${encodeURIComponent(programId)}/team`;

export const teamOffboardingRequestPath = (requestId: string) =>
  `/offboarding/team/${encodeURIComponent(requestId)}`;

export const onboardingProfilePath = (memberId: string) =>
  `/recruitment/onboarding/${encodeURIComponent(memberId)}`;
