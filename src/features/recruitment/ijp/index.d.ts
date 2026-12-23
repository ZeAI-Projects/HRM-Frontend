import type { ComponentType } from "react";

export const InternalJobPostingPage: ComponentType<{
  onBack?: () => void;
  initialTab?: "postings" | "applications" | "management";
  canManage?: boolean;
  canPublish?: boolean;
  canViewManagement?: boolean;
  readOnly?: boolean;
}>;
