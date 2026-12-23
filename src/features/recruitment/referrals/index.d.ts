import type { ComponentType } from "react";

export const JobReferralsPage: ComponentType<{
  onBack?: () => void;
  canManage?: boolean;
  canPublish?: boolean;
  canViewManagement?: boolean;
  readOnly?: boolean;
}>;
