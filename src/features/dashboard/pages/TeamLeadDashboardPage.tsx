import { TeamDashboardPage } from "@/features/dashboard/pages/TeamDashboardPage";
import "./DashboardPage.css";

/** Landing page for Team Lead: the team dashboard on its own route. */
export function TeamLeadDashboardPage() {
  return (
    <div className="dashboard-page dashboard-page--team">
      <TeamDashboardPage />
    </div>
  );
}
