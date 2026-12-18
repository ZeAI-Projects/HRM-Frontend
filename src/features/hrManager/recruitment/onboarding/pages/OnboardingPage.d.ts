import type { ComponentType } from "react";

declare const OnboardingPage: ComponentType<{
  onBack: () => void;
  mode?: "onboarding" | "probation";
}>;

export default OnboardingPage;
