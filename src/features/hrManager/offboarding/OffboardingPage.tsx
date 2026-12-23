import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { hasConfigurationAccess } from "@/features/authentication/roles";
import {
  OffboardingTabs,
  type OffboardingTab,
} from "@/features/hrManager/offboarding/OffboardingTabs";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";
import { TeamOffboardingPage } from "./TeamOffboardingPage";

/**
 * General > Off-boarding.
 * Everyone raises their own request ("My Offboarding"). The HR Manager also gets
 * the "Team Offboarding" tab to review other employees' requests.
 */
export function OffboardingPage() {
  const user = useCurrentUser();
  const location = useLocation();
  const requestedTab = (location.state as { tab?: OffboardingTab } | null)?.tab;
  const [tab, setTab] = useState<OffboardingTab>(
    requestedTab === "team" ? "team" : "my",
  );

  if (!hasConfigurationAccess(user.demoRole)) {
    return <OffboardingRequestPage />;
  }

  const tabs = <OffboardingTabs active={tab} onChange={setTab} />;
  return tab === "my" ? (
    <OffboardingRequestPage tabs={tabs} />
  ) : (
    <TeamOffboardingPage tabs={tabs} />
  );
}
