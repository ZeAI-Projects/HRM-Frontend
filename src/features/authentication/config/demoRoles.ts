import type { ComponentType, SVGProps } from "react";
import {
  EmployeeIcon,
  HrExecutiveIcon,
  HrManagerIcon,
  SuperAdminIcon,
  TeamLeadIcon,
} from "@/features/authentication/components/RoleIcons";
import type {
  AuthUser,
  UserRole,
} from "@/features/authentication/types/auth.types";

/** Shared demo identities used by both sign-in and role-aware dashboard mocks. */
export const DEMO_ROLE_USERS: Record<UserRole, AuthUser> = {
  employee: {
    id: "ZeAI001",
    name: "John Doe",
    initials: "JD",
    email: "john.doe@zeaisoft.com",
    role: "employee",
  },
  team_lead: {
    id: "ZeAI002",
    name: "Maya Chen",
    initials: "MC",
    email: "maya.chen@zeaisoft.com",
    role: "team_lead",
  },
  hr_executive: {
    id: "ZeAI115",
    name: "Priya Nair",
    initials: "PN",
    email: "priya.nair@zeaisoft.com",
    role: "hr_executive",
  },
  hr_manager: {
    id: "ZeAI004",
    name: "Gray Williams",
    initials: "GW",
    email: "gray.williams@zeaisoft.com",
    role: "hr_manager",
  },
  super_admin: {
    id: "ZeAI006",
    name: "Alex Morgan",
    initials: "AM",
    email: "alex.morgan@zeaisoft.com",
    role: "super_admin",
  },
};

/**
 * Work details (domain / designation / reporting line) for roles whose screens should show
 * their own identity instead of the default employee mock (HR Executive, HR Manager). Name, ID and email come from
 * DEMO_ROLE_USERS above, so changing a user there flows through to these screens.
 */
export const DEMO_ROLE_WORK_INFO: Partial<
  Record<UserRole, { domain: string; designation: string; reportsTo: string }>
> = {
  hr_executive: {
    domain: "Human Resources",
    designation: "HR Executive",
    reportsTo: DEMO_ROLE_USERS.hr_manager.name,
  },
  // HR Manager (Gray Williams, ZeAI004): profile, salary slip and offboarding show their own
  // identity. They report to the Super Admin.
  hr_manager: {
    domain: "Human Resources",
    designation: "HR Manager",
    reportsTo: DEMO_ROLE_USERS.super_admin.name,
  },
};

export const DEMO_ROLE_LABELS: Record<UserRole, string> = {
  employee: "Employee",
  team_lead: "Team Lead",
  hr_executive: "HR Executive",
  hr_manager: "HR Manager",
  super_admin: "Super Admin",
};

export interface DemoRoleOption {
  role: UserRole;
  title: string;
  subtitle: string;
  /** Short list of the modules this role gets on top of the shared dashboard. */
  modules: string[];
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Optional pill on the right of a wide card (used by Super Admin). */
  badge?: string;
}

/** The four standard role cards, shown in a 2 x 2 grid. */
export const DEMO_ROLES: DemoRoleOption[] = [
  {
    role: "employee",
    title: "Employee",
    subtitle: "Personal HR workspace",
    modules: ["Leaves", "Attendance", "Performance"],
    Icon: EmployeeIcon,
  },
  {
    role: "team_lead",
    title: "Team Lead",
    subtitle: "Team operations workspace",
    modules: ["Team Directory", "Approvals", "Feedback"],
    Icon: TeamLeadIcon,
  },
  {
    role: "hr_executive",
    title: "HR Executive",
    subtitle: "HR operations workspace",
    modules: ["Employee Records", "Requests", "Recruitment"],
    Icon: HrExecutiveIcon,
  },
  {
    role: "hr_manager",
    title: "HR Manager",
    subtitle: "HR leadership workspace",
    modules: ["HR Oversight", "Approvals", "Configuration"],
    Icon: HrManagerIcon,
  },
];

/** Full-width card at the bottom of the grid. */
export const SUPER_ADMIN_ROLE: DemoRoleOption = {
  role: "super_admin",
  title: "Super Admin",
  subtitle: "System administration and governance",
  modules: [],
  Icon: SuperAdminIcon,
  badge: "ADMIN ACCESS",
};
