import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

export type DemoRoleId =
  | "employee"
  | "team-lead"
  | "hr-executive"
  | "hr-manager"
  | "super-admin";

export interface DemoRoleUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  demoRole: DemoRoleId;
}

export interface DemoRoleConfig {
  id: DemoRoleId;
  label: string;
  cardSubtitle: string;
  capabilities: string;
  workspaceLabel: string;
  ssoDescription: string;
  ssoRoute: string;
  dashboardRoute: string;
  wideCard?: boolean;
  user: DemoRoleUser;
}

export const DEMO_ROLES: readonly DemoRoleConfig[] = [
  {
    id: "employee",
    label: "Employee",
    cardSubtitle: "Personal HR workspace",
    capabilities: "Leaves · Attendance · Performance",
    workspaceLabel: "Employee Workspace",
    ssoDescription:
      "Sign in securely with your organization's Single Sign-On to continue.",
    ssoRoute: `${ROUTES.LOGIN}/employee`,
    dashboardRoute: ROUTES.DASHBOARD,
    user: {
      id: DEFAULT_EMPLOYEE.id,
      name: DEFAULT_EMPLOYEE.name,
      initials: DEFAULT_EMPLOYEE.initials,
      email: DEFAULT_EMPLOYEE.email,
      role: DEFAULT_EMPLOYEE.role,
      demoRole: "employee",
    },
  },
  {
    id: "team-lead",
    label: "Team Lead",
    cardSubtitle: "Team operations workspace",
    capabilities: "Team Directory · Approvals · Feedback",
    workspaceLabel: "Team Lead Workspace",
    ssoDescription:
      "Sign in securely with your organization's Single Sign-On to open the Team Lead workspace.",
    ssoRoute: `${ROUTES.LOGIN}/team-lead`,
    dashboardRoute: ROUTES.TEAM_LEAD_DASHBOARD,
    user: {
      id: "ZeAI002",
      name: "Maya Chen",
      initials: "MC",
      email: "maya.chen@zeaisoft.com",
      role: "Team Lead",
      demoRole: "team-lead",
    },
  },
  {
    id: "hr-executive",
    label: "HR Executive",
    cardSubtitle: "HR operations workspace",
    capabilities: "Employee Records · Requests · Recruitment",
    workspaceLabel: "HR Executive Workspace",
    ssoDescription:
      "Sign in securely with your organization's Single Sign-On to open the HR Executive workspace.",
    ssoRoute: `${ROUTES.LOGIN}/hr-executive`,
    dashboardRoute: ROUTES.HR_EXECUTIVE_DASHBOARD,
    user: {
      id: "ZeAI003",
      name: "Priya Nair",
      initials: "PN",
      email: "priya.nair@zeaisoft.com",
      role: "HR Executive",
      demoRole: "hr-executive",
    },
  },
  {
    id: "hr-manager",
    label: "HR Manager",
    cardSubtitle: "HR leadership workspace",
    capabilities: "HR Oversight · Approvals · Configuration",
    workspaceLabel: "HR Manager Workspace",
    ssoDescription:
      "Sign in securely with your organization's Single Sign-On to open the HR Manager workspace.",
    ssoRoute: `${ROUTES.LOGIN}/hr-manager`,
    dashboardRoute: ROUTES.HR_MANAGER_DASHBOARD,
    user: {
      id: "ZeAI004",
      name: "Gray Williams",
      initials: "GW",
      email: "gray.williams@zeaisoft.com",
      role: "HR Manager",
      demoRole: "hr-manager",
    },
  },
  {
    id: "super-admin",
    label: "Super Admin",
    cardSubtitle: "System administration and governance",
    capabilities: "ADMIN ACCESS",
    workspaceLabel: "Super Admin Workspace",
    ssoDescription:
      "Sign in securely with your organization's Single Sign-On to open the Super Admin workspace.",
    ssoRoute: `${ROUTES.LOGIN}/super-admin`,
    dashboardRoute: ROUTES.SUPER_ADMIN_DASHBOARD,
    wideCard: true,
    user: {
      id: "ZeAI000",
      name: "Vikram Sethi",
      initials: "VS",
      email: "vikram.sethi@zeaisoft.com",
      role: "Super Admin",
      demoRole: "super-admin",
    },
  },
];

const ROLE_MAP: Record<DemoRoleId, DemoRoleConfig> = Object.fromEntries(
  DEMO_ROLES.map((role) => [role.id, role]),
) as Record<DemoRoleId, DemoRoleConfig>;

export function isDemoRoleId(value: string | undefined): value is DemoRoleId {
  return Boolean(value && value in ROLE_MAP);
}

export function getDemoRoleConfig(roleId?: DemoRoleId): DemoRoleConfig {
  return ROLE_MAP[roleId ?? "employee"] ?? ROLE_MAP.employee;
}

export function getDashboardRouteForRole(roleId?: DemoRoleId): string {
  return getDemoRoleConfig(roleId).dashboardRoute;
}

export const HR_WORKSPACE_ROLES: readonly DemoRoleId[] = [
  "hr-executive",
  "hr-manager",
  "super-admin",
];

export const CONFIGURATION_ROLES: readonly DemoRoleId[] = ["hr-manager"];

export const HR_MANAGER_VIEW_ROLES: readonly DemoRoleId[] = [
  "hr-manager",
  "super-admin",
];

export function isSuperAdmin(roleId?: DemoRoleId): boolean {
  return roleId === "super-admin";
}

export function hasHrWorkspace(roleId?: DemoRoleId): boolean {
  return roleId !== undefined && HR_WORKSPACE_ROLES.includes(roleId);
}

export function hasConfigurationAccess(roleId?: DemoRoleId): boolean {
  return roleId !== undefined && CONFIGURATION_ROLES.includes(roleId);
}

export function hasHrManagerViewAccess(roleId?: DemoRoleId): boolean {
  return roleId !== undefined && HR_MANAGER_VIEW_ROLES.includes(roleId);
}

export const HR_ROLE_WORK_INFO: Partial<
  Record<DemoRoleId, { domain: string; designation: string; reportsTo: string }>
> = {
  "hr-executive": {
    domain: "Human Resources",
    designation: "HR Executive",
    reportsTo: getDemoRoleConfig("hr-manager").user.name,
  },
  "hr-manager": {
    domain: "Human Resources",
    designation: "HR Manager",
    // The HR Manager's requests are approved by Alex Martin.
    reportsTo: "Alex Martin",
  },
};
