import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import {
  PROFILE_SECTIONS,
  ProfileIdentityCard,
  ProfileSectionCard,
} from "@/features/profile";
import { fetchTlDirectory } from "@/features/teamLead/teamLeadSlice";
import type { TeamMemberRecord } from "@/features/teamLead/types/teamLead.types";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/profile/styles/profile.css";
import "@/features/teamLead/styles/teamLead.css";

export function ResourceProfilePage({
  directoryRoute = ROUTES.TEAM_LEAD_DIRECTORY,
  extraMembers = [],
}: {
  directoryRoute?: string;
  extraMembers?: TeamMemberRecord[];
} = {}) {
  const { memberId = "" } = useParams<{ memberId: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { directory, directoryLoading } = useAppSelector((s) => s.teamLead);

  useEffect(() => {
    if (directory.length === 0) {
      dispatch(fetchTlDirectory());
    }
  }, [directory.length, dispatch]);

  const member =
    directory.find(
      (item) => item.id.toLowerCase() === memberId.toLowerCase(),
    ) ??
    extraMembers.find(
      (item) => item.id.toLowerCase() === memberId.toLowerCase(),
    );

  if (directoryLoading && !member) {
    return (
      <div className="card loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading resource profile...</p>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="profile-page tl-resource-profile">
        <StatusBanner
          tone="error"
          message={`Resource "${memberId}" was not found in Team Directory.`}
          actionLabel="Back to Team Directory"
          onAction={() => navigate(directoryRoute)}
        />
      </div>
    );
  }

  const { profile } = member;

  return (
    <div className="profile-page tl-resource-profile">
      <header className="profile-page__header">
        <button
          className="profile-page__back"
          type="button"
          aria-label="Back to Team Directory"
          onClick={() => navigate(directoryRoute)}
        >
          <ArrowLeftIcon />
        </button>

        <div>
          <h1>{profile.identity.name} - Profile</h1>
          <p>
            View and manage employee personal, educational and professional
            information
          </p>
        </div>

        <div className="profile-page__last-updated">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6h16M4 12h10M4 18h7" />
          </svg>
          <span>Last updated: {profile.lastUpdated}</span>
        </div>
      </header>

      <div className="profile-layout">
        <div className="tl-resource-sidebar">
          <ProfileIdentityCard identity={profile.identity} />

          <section
            className="tl-resource-metrics"
            aria-labelledby="tl-resource-kpi-title"
          >
            <h3 id="tl-resource-kpi-title">Performance KPI</h3>
            <div className="tl-resource-kpi-grid">
              <div className="tl-resource-kpi-tile">
                <strong>{profile.performanceKpis.productivity}%</strong>
                <span>PRODUCTIVITY</span>
              </div>
              <div className="tl-resource-kpi-tile">
                <strong>{profile.performanceKpis.quality}%</strong>
                <span>QUALITY</span>
              </div>
              <div className="tl-resource-kpi-tile">
                <strong>{profile.performanceKpis.attendance}%</strong>
                <span>ATTENDANCE</span>
              </div>
              <div className="tl-resource-kpi-tile">
                <strong>{profile.performanceKpis.results}%</strong>
                <span>RESULTS</span>
              </div>
            </div>
          </section>

          <section
            className="tl-resource-leaves"
            aria-labelledby="tl-resource-leave-title"
          >
            <h3 id="tl-resource-leave-title">Leave Summary</h3>
            <div className="tl-resource-leave-grid">
              <div className="tl-resource-leave-card">
                <span className="tl-resource-leave-card__label">
                  CASUAL LEAVE
                </span>
                <strong>{profile.leaveSummary.casualLeaveDays} days</strong>
                <span className="tl-resource-leave-card__sub">
                  Available balance
                </span>
              </div>
              <div className="tl-resource-leave-card">
                <span className="tl-resource-leave-card__label">
                  SICK LEAVE
                </span>
                <strong>{profile.leaveSummary.sickLeaveDays} days</strong>
                <span className="tl-resource-leave-card__sub">
                  Available balance
                </span>
              </div>
            </div>
          </section>
        </div>

        <section className="profile-sections" aria-label="Resource profile details">
          {PROFILE_SECTIONS.map((section) => (
            <ProfileSectionCard
              key={section.id}
              section={section}
              values={profile[section.id]}
              readOnly
            />
          ))}
        </section>
      </div>
    </div>
  );
}
