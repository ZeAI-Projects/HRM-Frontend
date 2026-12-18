import type { ComponentType } from "react";

export const PoliciesPage: ComponentType<{
  onBack?: () => void;
  /** HR Manager: show Add Policy, Edit and Delete. */
  canManage?: boolean;
}>;
