import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector } from "@/hooks/useAppSelector";
import {
  OffboardingTabs,
  type OffboardingTab,
} from "@/features/offboarding/components/OffboardingTabs";
import { OffboardingRequestPage } from "./OffboardingRequestPage";
import { TeamOffboardingPage } from "./TeamOffboardingPage";

/**
 * General > Off-boarding.
 * Everyone raises their own request ("My Offboarding"). The HR Manager also gets
 * the "Team Offboarding" tab to review other employees' requests.
 */
export function OffboardingPage() {
  const role = useAppSelector((state) => state.auth.session.user.role);
  const location = useLocation();
  const requestedTab = (location.state as { tab?: OffboardingTab } | null)?.tab;
  const [tab, setTab] = useState<OffboardingTab>(
    requestedTab === "my" ? "my" : "team",
  );

  if (role !== "hr_manager") {
    return <OffboardingRequestPage />;
  }

  const tabs = <OffboardingTabs active={tab} onChange={setTab} />;
  return tab === "my" ? (
    <OffboardingRequestPage tabs={tabs} />
  ) : (
    <TeamOffboardingPage tabs={tabs} />
  );
}
