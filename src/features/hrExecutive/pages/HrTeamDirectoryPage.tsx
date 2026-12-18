import { TeamDirectoryPage } from "@/features/teamLead/pages/TeamDirectoryPage";

/**
 * HR Executive & HR Manager Team Directory screen.
 * Reuses TL's TeamDirectoryPage implementation configured for HR routes.
 */
export function HrTeamDirectoryPage() {
  return <TeamDirectoryPage mode="hr" />;
}
