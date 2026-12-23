import type { ComponentType } from "react";

export const OnboardingPage: ComponentType<{
  onBack?: () => void;
  mode?: "onboarding" | "probation";
  readOnly?: boolean;
}>;
