import type { UserRole } from "@/features/authentication/types/auth.types";

/**
 * Roles that get the HR workspace on top of the shared employee screens:
 * Team Dashboard, Team Directory, team Leave & Permission requests and team Performance.
 * Add a role here to give it the same screens.
 */
export const HR_WORKSPACE_ROLES: readonly UserRole[] = ["hr_executive", "hr_manager"];

export function hasHrWorkspace(role?: UserRole): boolean {
  return role !== undefined && HR_WORKSPACE_ROLES.includes(role);
}

/**
 * Roles that get the Configuration menu (Finance & Payroll, Shift and Holiday configuration)
 * and the Team Payroll tab. HR Manager only: HR Executive keeps the shared HR workspace
 * but cannot manage payroll or organisation settings.
 */
export const CONFIGURATION_ROLES: readonly UserRole[] = ["hr_manager"];

export function hasConfigurationAccess(role?: UserRole): boolean {
  return role !== undefined && CONFIGURATION_ROLES.includes(role);
}
