import type { ComponentType } from "react";
import type { UserRole } from "@/features/authentication/types/auth.types";

export type ConfigurationTab = "shift" | "holiday";

export const ConfigurationPage: ComponentType<{
  initialTab?: ConfigurationTab;
  onBack?: () => void;
  onTabChange?: (tab: ConfigurationTab) => void;
}>;

export interface ConfigurationNavItem {
  key: string;
  label: string;
  path: string;
}

export interface ConfigurationNavGroup {
  key: string;
  label: string;
  items: ConfigurationNavItem[];
}

export const CONFIGURATION_PATHS: {
  FINANCE_PAYROLL: string;
  SHIFT: string;
  HOLIDAY: string;
};
export const CONFIGURATION_NAV: ConfigurationNavGroup;
export function getConfigurationNav(role?: UserRole): ConfigurationNavGroup | null;
