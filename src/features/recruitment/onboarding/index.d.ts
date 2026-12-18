import type { ComponentType } from "react";

export const OnboardingPage: ComponentType<{
  onBack?: () => void;
  initialTab?: "onboarding" | "probation";
}>;
