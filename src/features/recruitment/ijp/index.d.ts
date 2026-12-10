import type { ComponentType } from "react";

export const InternalJobPostingPage: ComponentType<{
  onBack?: () => void;
  initialTab?: "postings" | "applications";
}>;
