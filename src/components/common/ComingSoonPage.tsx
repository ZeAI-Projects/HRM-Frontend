import { useNavigate } from "react-router-dom";
import { PageBackButton } from "@/components/common/PageBackButton";
import { getDashboardRouteForRole } from "@/features/authentication/config/roleWorkspaces";
import { useAppSelector } from "@/hooks/useAppSelector";

interface ComingSoonPageProps {
  title: string;
}

export function ComingSoonPage({ title }: ComingSoonPageProps) {
  const navigate = useNavigate();
  const role = useAppSelector((state) => state.auth.session.user.role);
  const dashboardRoute = getDashboardRouteForRole(role);

  return (
    <section aria-labelledby="coming-soon-title" style={{ padding: "12px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <PageBackButton to={dashboardRoute} ariaLabel="Back to Dashboard" />
        <div>
          <h1 id="coming-soon-title" style={{ margin: 0, fontSize: "28px", fontWeight: 800 }}>
            {title}
          </h1>
        </div>
      </div>

      <div className="card empty-state" role="status">
        <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-heading)", margin: "0 0 8px" }}>
          {title} is coming soon.
        </p>
        <button type="button" className="btn-primary" onClick={() => navigate(dashboardRoute)}>
          Return to Dashboard
        </button>
      </div>
    </section>
  );
}
