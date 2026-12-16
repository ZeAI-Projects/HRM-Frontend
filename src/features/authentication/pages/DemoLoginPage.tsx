import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logoSso from "@/assets/images/zeka-logo-sso.png";
import { StatusBanner } from "@/components/common/StatusBanner";
import { COPYRIGHT_TEXT } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { clearAuthError, signInWithDemoRole } from "@/features/authentication/authSlice";
import {
  PlusLargeIcon,
  PlusSmallIcon,
  ShieldCheckIcon,
} from "@/features/authentication/components/RoleIcons";
import { RoleCard } from "@/features/authentication/components/RoleCard";
import { DEMO_ROLES, SUPER_ADMIN_ROLE } from "@/features/authentication/config/demoRoles";
import type { UserRole } from "@/features/authentication/types/auth.types";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "./DemoLoginPage.css";

export function DemoLoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);

  async function handleSelectRole(role: UserRole) {
    setActiveRole(role);
    const result = await dispatch(signInWithDemoRole(role));
    if (signInWithDemoRole.fulfilled.match(result)) {
      navigate(ROUTES.DASHBOARD);
    } else {
      setActiveRole(null);
    }
  }

  return (
    <main className="demo-page">
      <aside className="demo-left" aria-label="ZeKA HR overview">
        <span className="demo-orb demo-orb--1" aria-hidden="true" />
        <span className="demo-orb demo-orb--2" aria-hidden="true" />
        <span className="demo-orb demo-orb--3" aria-hidden="true" />

        <div className="demo-brand">
          <img src={logoSso} alt="ZeKA HR Management" />
        </div>

        <div className="demo-hero">
          <span className="demo-badge">
            <span className="demo-badge__dot" aria-hidden="true" />
            Employee Workspace
          </span>

          <p className="demo-hero__title">
            One workspace.
            <br />
            Every role.
          </p>
          <p className="demo-hero__text">
            A secure place to manage people, performance and everyday HR tasks.
          </p>
        </div>

        <ul className="demo-points">
          <li className="demo-point">
            <span className="demo-point__icon">
              <PlusLargeIcon />
            </span>
            <span>
              <strong>One sign-in experience</strong>
              <span>Use your organisation&apos;s account</span>
            </span>
          </li>
          <li className="demo-point">
            <span className="demo-point__icon">
              <ShieldCheckIcon />
            </span>
            <span>
              <strong>Role-based access</strong>
              <span>Your workspace follows your role</span>
            </span>
          </li>
        </ul>

        <p className="demo-copyright">{COPYRIGHT_TEXT}</p>
      </aside>

      <section className="demo-right" aria-labelledby="demo-title">
        <div className="demo-right__inner">
          <p className="demo-eyebrow">ZeKA HRM · Demo Mode</p>
          <h1 id="demo-title" className="demo-title">
            Choose a demo account
          </h1>
          <p className="demo-subtitle">Select a role to preview its workspace and permissions.</p>

          <div className="demo-notice">
            <span className="demo-notice__icon" aria-hidden="true">
              <PlusSmallIcon />
            </span>
            Demo sign-in only · No Microsoft credentials are required for this preview.
          </div>

          {error && (
            <div className="demo-error">
              <StatusBanner tone="error" message={error} onDismiss={() => dispatch(clearAuthError())} />
            </div>
          )}

          <div className="demo-grid">
            {DEMO_ROLES.map((option) => (
              <RoleCard
                key={option.role}
                option={option}
                busy={loading && activeRole === option.role}
                disabled={loading}
                onSelect={handleSelectRole}
              />
            ))}
            <RoleCard
              wide
              option={SUPER_ADMIN_ROLE}
              busy={loading && activeRole === SUPER_ADMIN_ROLE.role}
              disabled={loading}
              onSelect={handleSelectRole}
            />
          </div>

          <p className="demo-footnote">Demo account selection is for presentation purposes only.</p>
        </div>
      </section>
    </main>
  );
}
