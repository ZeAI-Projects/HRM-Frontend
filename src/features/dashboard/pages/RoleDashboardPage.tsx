import { BarChartSquareIcon, LogOutIcon, ShieldIcon } from "@/assets/icons";
import { useLogout } from "@/features/authentication/hooks/useLogout";
import {
  getDemoRoleConfig,
  type DemoRoleId,
} from "@/features/authentication/roles";
import { useAppSelector } from "@/hooks/useAppSelector";
import "./RoleDashboardPage.css";

interface RoleDashboardPageProps {
  roleId: Exclude<DemoRoleId, "employee">;
}

export function RoleDashboardPage({ roleId }: RoleDashboardPageProps) {
  const user = useAppSelector((s) => s.auth.session.user);
  const roleConfig = getDemoRoleConfig(roleId);

  const logout = useLogout();

  async function handleSwitchRole() {
    await logout();
  }

  return (
    <div className="role-dashboard-page">
      <section className="role-dashboard-hero card" aria-label={`${roleConfig.label} dashboard`}>
        <div className="role-dashboard-hero__main">
          <div className="role-dashboard-hero__icon" aria-hidden="true">
            <BarChartSquareIcon />
          </div>
          <div>
            <h1>Welcome back, {user.name}!</h1>
            <p>{roleConfig.cardSubtitle}</p>
            <div className="role-dashboard-hero__meta">
              <span className="role-dashboard-pill">{roleConfig.label}</span>
              <span className="role-dashboard-id">Employee ID: {user.id}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary role-dashboard-switch"
          onClick={() => void handleSwitchRole()}
        >
          <LogOutIcon />
          <span>Switch demo account</span>
        </button>
      </section>

      <section className="role-dashboard-summary card" aria-label="Workspace overview">
        <div className="role-dashboard-summary__head">
          <span className="role-dashboard-summary__badge" aria-hidden="true">
            <ShieldIcon />
          </span>
          <div>
            <h2>{roleConfig.workspaceLabel}</h2>
            <p>
              Signed in via Demo SSO as <strong>{roleConfig.label}</strong>
            </p>
          </div>
        </div>
        <div className="role-dashboard-summary__scope">
          <span>Workspace focus</span>
          <strong>{roleConfig.capabilities}</strong>
        </div>
      </section>
    </div>
  );
}
