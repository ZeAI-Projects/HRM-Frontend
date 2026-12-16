import type { ComponentType } from "react";

export const InternalJobPostingPage: ComponentType<{
  onBack?: () => void;
  initialTab?: "postings" | "applications";
  /** HR Executive only: adds the Application Management tab. */
  canManage?: boolean;
}>;
