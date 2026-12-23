import { ROUTES } from "@/constants/routes";
import { useMemo } from "react";
import {
  buildHrEmployeeGroups,
  HR_EXECUTIVES_UNDER_MANAGER,
} from "@/features/hrExecutive/data/hrDashboardGroups";
import { ResourceProfilePage } from "@/features/teamLead/pages/ResourceProfilePage";
import { useAppSelector } from "@/hooks/useAppSelector";

/**
 * HR Executive & HR Manager Resource Profile screen.
 * Reuses TL's ResourceProfilePage (and shared profile cards) with HR directory back navigation.
 */
export function HrResourceProfilePage() {
  const directory = useAppSelector((s) => s.teamLead.directory);
  // Team Leads shown on the HR dashboard can be opened too.
  const extraMembers = useMemo(
    () => [
      ...HR_EXECUTIVES_UNDER_MANAGER,
      ...buildHrEmployeeGroups(directory).flatMap((group) => group.lead ?? []),
    ],
    [directory],
  );
  return (
    <ResourceProfilePage
      directoryRoute={ROUTES.TEAM_DIRECTORY}
      extraMembers={extraMembers}
    />
  );
}
