import { hasConfigurationAccess } from "@/features/authentication/utils/roleAccess";

/**
 * Paths for the Configuration menu. Add these to ROUTES / the router.
 * Shift and holiday configuration are one page (two tabs), so both paths render
 * <ConfigurationPage initialTab="shift" | "holiday" />.
 */
export const CONFIGURATION_PATHS = {
  FINANCE_PAYROLL: "/configuration/finance-payroll",
  SHIFT: "/configuration/shift",
  HOLIDAY: "/configuration/holiday",
};

export const CONFIGURATION_NAV = {
  key: "configuration",
  label: "Configuration",
  items: [
    { key: "finance-payroll", label: "Finance & Payroll", path: CONFIGURATION_PATHS.FINANCE_PAYROLL },
    { key: "shift", label: "Shift Configuration", path: CONFIGURATION_PATHS.SHIFT },
    { key: "holiday", label: "Holiday Configuration", path: CONFIGURATION_PATHS.HOLIDAY },
  ],
};

/** The Configuration menu for a role, or null when the role should not see it (HR Manager only). */
export function getConfigurationNav(role) {
  return hasConfigurationAccess(role) ? CONFIGURATION_NAV : null;
}
