import { useNavigate } from "react-router-dom";
import { DEMO_ROLES, type DemoRoleId } from "@/features/authentication/roles";
import "./DemoAccountSelectionPage.css";

function BrandPlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14M12 5v14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BrandShieldCheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l8 3.2v6.4c0 5.6-4 8.8-8 10.4-4-1.6-8-4.8-8-10.4V6.2L12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m8.8 12.2 2.4 2.4 4.8-5.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoPlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="#6F31D1" fillOpacity="0.14" />
      <path
        d="M5 8h6M8 5v6"
        stroke="#6F31D1"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
      <path
        d="M1 7h14m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RoleIcon({ roleId }: { roleId: DemoRoleId }) {
  switch (roleId) {
    case "employee":
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.9" />
          <path
            d="M5 27c1.8-6.5 6.3-9.5 11-9.5s9.2 3 11 9.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "team-lead":
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="12" cy="11" r="4.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="22.5" cy="12.5" r="3.6" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M4.5 26.5c.9-5.8 4.1-9 7.5-9s6.6 3.2 7.5 9M19.5 20c4.2 0 6.8 2.4 7.7 6.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "hr-executive":
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M6 4h16v20H6V4Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9.5h9M9.5 14h9M9.5 18.5h6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "hr-manager":
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M4 23V11.5L14 5.5l10 6V23M9 23v-6.5h10V23M14 5.5V2.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "super-admin":
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M16 4l11 4.2v8.4c0 7.6-5 12.6-11 15.2-6-2.6-11-7.6-11-15.2V8.2L16 4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="m10.8 16.5 3.4 3.4 6.8-7.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function DemoAccountSelectionPage() {
  const navigate = useNavigate();

  function handleSelectRole(ssoRoute: string, roleId: DemoRoleId) {
    navigate(ssoRoute, { state: { role: roleId } });
  }

  return (
    <main className="demo-select-page">
      <section className="demo-brand" aria-label="ZeKA workspace overview">
        <div className="demo-brand__circle demo-brand__circle--1" aria-hidden="true" />
        <div className="demo-brand__circle demo-brand__circle--2" aria-hidden="true" />
        <div className="demo-brand__circle demo-brand__circle--3" aria-hidden="true" />

        <div className="demo-brand__content">
          <div className="demo-brand__logo">ZeKA</div>

          <div className="demo-brand__badge">
            <span className="demo-brand__badge-dot" aria-hidden="true" />
            <span>Employee Workspace</span>
          </div>

          <div className="demo-brand__hero">
            <h1>
              One workspace.
              <br />
              Every role.
            </h1>
            <p>
              A secure place to manage people,
              <br />
              performance and everyday HR tasks.
            </p>
          </div>

          <div className="demo-brand__features">
            <div className="demo-brand__feature">
              <span className="demo-brand__feature-icon" aria-hidden="true">
                <BrandPlusIcon />
              </span>
              <div>
                <strong>One sign-in experience</strong>
                <span>Use your organisation&apos;s account</span>
              </div>
            </div>

            <div className="demo-brand__feature">
              <span className="demo-brand__feature-icon" aria-hidden="true">
                <BrandShieldCheckIcon />
              </span>
              <div>
                <strong>Role-based access</strong>
                <span>Your workspace follows your role</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="demo-brand__footer">
          © 2026 ZeAI Technologies. All rights reserved.
        </footer>
      </section>

      <section className="demo-main" aria-label="Choose a demo account">
        <div className="demo-main__inner">
          <header className="demo-main__header">
            <p className="demo-main__eyebrow">ZEKA HRM · DEMO MODE</p>
            <h2>Choose a demo account</h2>
            <p className="demo-main__sub">
              Select a role to preview its workspace and permissions.
            </p>
          </header>

          <div className="demo-info-banner" role="note">
            <InfoPlusIcon />
            <span>
              Demo sign-in only · No Microsoft credentials are required for this preview.
            </span>
          </div>

          <div className="demo-role-grid" role="list" aria-label="Demo roles">
            {DEMO_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                role="listitem"
                className={`demo-role-card ${role.wideCard ? "demo-role-card--wide" : ""}`}
                onClick={() => handleSelectRole(role.ssoRoute, role.id)}
              >
                <div className="demo-role-card__top">
                  <span className="demo-role-card__icon" aria-hidden="true">
                    <RoleIcon roleId={role.id} />
                  </span>
                  <div>
                    <h3>{role.label}</h3>
                    <p>{role.cardSubtitle}</p>
                  </div>
                </div>

                {role.wideCard ? (
                  <span className="demo-role-card__pill">{role.capabilities}</span>
                ) : (
                  <div className="demo-role-card__footer">
                    <span>{role.capabilities}</span>
                    <span className="demo-role-card__arrow" aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>

          <p className="demo-main__disclaimer">
            Demo account selection is for presentation purposes only.
          </p>
        </div>
      </section>
    </main>
  );
}
