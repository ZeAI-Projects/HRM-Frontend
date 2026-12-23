import { ROUTES } from "@/constants/routes";
import { HR_EXECUTIVES_UNDER_MANAGER } from "@/features/hrExecutive/data/hrDashboardGroups";
import { ResourceProfilePage } from "@/features/teamLead/pages/ResourceProfilePage";

/**
 * HR Executive & HR Manager Resource Profile screen.
 * Reuses TL's ResourceProfilePage (and shared profile cards) with HR directory back navigation.
 */
export function HrResourceProfilePage() {
  return (
    <ResourceProfilePage
      directoryRoute={ROUTES.TEAM_DIRECTORY}
      extraMembers={HR_EXECUTIVES_UNDER_MANAGER}
    />
  );
}
