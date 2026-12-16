import { ROUTES } from "@/constants/routes";
import type { UserRole } from "@/features/authentication/types/auth.types";

export interface RoleWorkspace {
  role: UserRole;
  /** URL segment used in /login/:role. */
  slug: string;
  label: string;
  workspaceLabel: string;
  cardSubtitle: string;
  capabilities: string;
  ssoDescription: string;
  /** Role-specific SSO screen. */
  ssoRoute: string;
  /** Where this role lands after signing in. */
  dashboardRoute: string;
}

const sso = (slug: string) => `${ROUTES.LOGIN}/${slug}`;
const intro = "Sign in securely with your organization's Single Sign-On";

export const ROLE_WORKSPACES: Record<UserRole, RoleWorkspace> = {
  employee: {
    role: "employee",
    slug: "employee",
    label: "Employee",
    workspaceLabel: "Employee Workspace",
    cardSubtitle: "Personal HR workspace",
    capabilities: "Leaves · Attendance · Performance",
    ssoDescription: `${intro} to continue.`,
    ssoRoute: sso("employee"),
    dashboardRoute: ROUTES.DASHBOARD,
  },
  team_lead: {
    role: "team_lead",
    slug: "team-lead",
    label: "Team Lead",
    workspaceLabel: "Team Lead Workspace",
    cardSubtitle: "Team operations workspace",
    capabilities: "Team Directory · Approvals · Feedback",
    ssoDescription: `${intro} to open the Team Lead workspace.`,
    ssoRoute: sso("team-lead"),
    dashboardRoute: ROUTES.TEAM_LEAD_DASHBOARD,
  },
  hr_executive: {
    role: "hr_executive",
    slug: "hr-executive",
    label: "HR Executive",
    workspaceLabel: "HR Executive Workspace",
    cardSubtitle: "HR operations workspace",
    capabilities: "Employee Records · Requests · Recruitment",
    ssoDescription: `${intro} to open the HR Executive workspace.`,
    ssoRoute: sso("hr-executive"),
    dashboardRoute: ROUTES.HR_EXECUTIVE_DASHBOARD,
  },
  hr_manager: {
    role: "hr_manager",
    slug: "hr-manager",
    label: "HR Manager",
    workspaceLabel: "HR Manager Workspace",
    cardSubtitle: "HR leadership workspace",
    capabilities: "HR Oversight · Approvals · Configuration",
    ssoDescription: `${intro} to open the HR Manager workspace.`,
    ssoRoute: sso("hr-manager"),
    dashboardRoute: ROUTES.HR_MANAGER_DASHBOARD,
  },
  super_admin: {
    role: "super_admin",
    slug: "super-admin",
    label: "Super Admin",
    workspaceLabel: "Super Admin Workspace",
    cardSubtitle: "System administration and governance",
    capabilities: "ADMIN ACCESS",
    ssoDescription: `${intro} to open the Super Admin workspace.`,
    ssoRoute: sso("super-admin"),
    dashboardRoute: ROUTES.SUPER_ADMIN_DASHBOARD,
  },
};

export function getRoleWorkspace(role?: UserRole): RoleWorkspace {
  return ROLE_WORKSPACES[role ?? "employee"] ?? ROLE_WORKSPACES.employee;
}

export function getDashboardRouteForRole(role?: UserRole): string {
  return getRoleWorkspace(role).dashboardRoute;
}

export function getSsoRouteForRole(role: UserRole): string {
  return getRoleWorkspace(role).ssoRoute;
}

/** Resolve the /login/:role URL segment to a role, or null if it is not one. */
export function roleFromSlug(slug: string | undefined): UserRole | null {
  const match = Object.values(ROLE_WORKSPACES).find((w) => w.slug === slug);
  return match ? match.role : null;
}
