import type { ComponentType } from "react";

export const PoliciesPage: ComponentType<{
  onBack?: () => void;
  canManage?: boolean;
}>;
