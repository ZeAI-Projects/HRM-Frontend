import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  CheckIcon,
  ClockIcon,
  LockIcon,
  MegaphoneIcon,
  ShieldIcon,
  TrendLineIcon,
  UserPlusIcon,
} from "@/assets/icons";
import logoSso from "@/assets/images/zeka-logo-sso.png";
import { StatusBanner } from "@/components/common/StatusBanner";
import { COPYRIGHT_TEXT } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { clearAuthError, signInWithSso } from "@/features/authentication/authSlice";
import {
  getDemoRoleConfig,
  isDemoRoleId,
  type DemoRoleId,
} from "@/features/authentication/roles";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "./LoginPage.css";

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { role: roleParam } = useParams<{ role?: string }>();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [supportOpen, setSupportOpen] = useState(false);

  if (roleParam && !isDemoRoleId(roleParam)) {
    return <Navigate to={ROUTES.ROOT} replace />;
  }

  const stateRole = (location.state as { role?: DemoRoleId } | null)?.role;
  const selectedRoleId: DemoRoleId = isDemoRoleId(roleParam)
    ? roleParam
    : isDemoRoleId(stateRole)
      ? stateRole
      : "employee";
  const roleConfig = getDemoRoleConfig(selectedRoleId);

  async function handleSsoLogin() {
    const result = await dispatch(signInWithSso(roleConfig.id));
    if (signInWithSso.fulfilled.match(result)) {
      navigate(roleConfig.dashboardRoute);
    }
  }

  return (
    <main className="sso-page">
      <section className="sso-left" aria-label="ZeKA HR overview">
        <div className="sso-circle-1" aria-hidden="true" />
        <div className="sso-circle-2" aria-hidden="true" />
        <div className="sso-circle-3" aria-hidden="true" />

        <div className="sso-brand">
          <img src={logoSso} alt="ZeKA HR Management" />
        </div>

        <div className="sso-hero">
          <div className="sso-badge">
            <span className="sso-badge__dot" aria-hidden="true" />
            <span>{roleConfig.workspaceLabel}</span>
          </div>

          <h1>
            Empower your people.
            <br />
            Simplify every HR task.
          </h1>
          <p>
            One secure workspace for attendance, performance, recruitment and company announcements.
          </p>

          <div className="sso-feature-grid">
            <div className="sso-feature-card">
              <div className="sso-feature-icon">
                <ClockIcon />
              </div>
              <div>
                <strong>Time &amp; Attendance</strong>
                <span>Clock-ins, shifts and leave</span>
              </div>
            </div>
            <div className="sso-feature-card">
              <div className="sso-feature-icon">
                <TrendLineIcon />
              </div>
              <div>
                <strong>Performance</strong>
                <span>Goals, reviews and growth</span>
              </div>
            </div>
            <div className="sso-feature-card">
              <div className="sso-feature-icon">
                <UserPlusIcon />
              </div>
              <div>
                <strong>Recruitment</strong>
                <span>Hiring and internal jobs</span>
              </div>
            </div>
            <div className="sso-feature-card">
              <div className="sso-feature-icon">
                <MegaphoneIcon />
              </div>
              <div>
                <strong>Announcements</strong>
                <span>Company news, instantly</span>
              </div>
            </div>
          </div>

          <div className="sso-trust-row">
            <span className="sso-trust-pill">
              <span className="sso-trust-check" aria-hidden="true">
                <CheckIcon />
              </span>
              Encrypted sign-in
            </span>
            <span className="sso-trust-pill">
              <span className="sso-trust-check" aria-hidden="true">
                <CheckIcon />
              </span>
              Multi-factor ready
            </span>
            <span className="sso-trust-pill">
              <span className="sso-trust-check" aria-hidden="true">
                <CheckIcon />
              </span>
              Role-based access
            </span>
          </div>
        </div>

        <div className="sso-footer">{COPYRIGHT_TEXT}</div>
      </section>

      <section className="sso-right" aria-label="Single Sign-On">
        <div className="sso-ghost-card sso-ghost-card--top" aria-hidden="true">
          <span style={{ color: "#10B981", fontWeight: 700 }}>✓</span>
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700 }}>Leave approved</div>
            <div style={{ fontSize: "11px" }}>Casual leave · 2 days</div>
          </div>
        </div>

        <div className="sso-ghost-card sso-ghost-card--bottom" aria-hidden="true">
          <div style={{ fontSize: "10px", fontWeight: 700 }}>● CHECKED IN</div>
          <div style={{ fontSize: "16px", fontWeight: 800 }}>09:02 AM</div>
          <div style={{ fontSize: "11px" }}>On time today</div>
        </div>

        <div className="sso-card">
          <div className="sso-lock-ring">
            <div className="sso-lock-inner">
              <LockIcon />
            </div>
          </div>

          <h2>Welcome to ZeKA</h2>
          <p className="sso-card__sub">{roleConfig.ssoDescription}</p>

          {error && (
            <StatusBanner
              tone="error"
              message={error}
              onDismiss={() => dispatch(clearAuthError())}
            />
          )}

          <button
            type="button"
            className="sso-login-btn"
            onClick={handleSsoLogin}
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "LOGIN"}
          </button>

          <div className="sso-divider">protected sign-in</div>

          <div className="sso-note">
            <ShieldIcon />
            <span>Redirects to your company&apos;s secure sign-in page</span>
          </div>

          <div className="sso-help">
            Need help?{" "}
            <button type="button" onClick={() => setSupportOpen(true)}>
              Contact your HR admin
            </button>
          </div>
          <div className="sso-switch">
            <Link to={ROUTES.ROOT}>Switch demo account</Link>
          </div>
        </div>
      </section>

      {supportOpen && (
        <div
          className="sso-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hr-support-title"
          onClick={() => setSupportOpen(false)}
        >
          <div className="sso-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="hr-support-title" style={{ margin: "0 0 8px", fontSize: "18px" }}>
              HR &amp; SSO Support
            </h3>
            <p style={{ margin: "0 0 16px", color: "#4E4A6E", fontSize: "13.5px" }}>
              If you are unable to access your ZeKA Employee Workspace via Single Sign-On, reach out
              to HR Operations at <strong>hr-support@zeaisoft.com</strong> or ext. <strong>4100</strong>.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn-primary" onClick={() => setSupportOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
