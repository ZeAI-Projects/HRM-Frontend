import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import {
  PROFILE_SECTIONS,
  ProfileIdentityCard,
  ProfileSectionCard,
} from "@/features/profile";
import { findOnboardingRecordById } from "@/features/hrManager/recruitment/onboarding/services/onboardingRecordsStore";
import {
  buildOnboardingProfile,
  type OnboardingRecordLike,
} from "@/features/hrManager/recruitment/onboarding/services/onboardingProfileBuilder";
import "@/features/profile/styles/profile.css";

interface LocationState {
  onboardingRecord?: OnboardingRecordLike;
}

/**
 * Onboarding employee profile view opened exclusively from the Onboarding Process grid.
 * Pending onboarding records show basic details with remaining fields/sections marked as
 * "Incomplete · Yet to be filled", and selected onboarded profiles display partial details.
 */
export default function OnboardingProfilePage() {
  const { memberId = "" } = useParams<{ memberId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as LocationState | null) ?? null;

  const record = useMemo<OnboardingRecordLike | undefined>(() => {
    const fromStore = findOnboardingRecordById(memberId);
    if (fromStore) return fromStore;
    if (
      state?.onboardingRecord &&
      state.onboardingRecord.employeeId.toLowerCase() === memberId.toLowerCase()
    ) {
      return state.onboardingRecord;
    }
    return undefined;
  }, [memberId, state]);

  if (!record) {
    return (
      <div className="profile-page">
        <StatusBanner
          tone="error"
          message={`Onboarding record "${memberId}" was not found.`}
          actionLabel="Back to Onboarding"
          onAction={() => navigate(ROUTES.RECRUITMENT_ONBOARDING)}
        />
      </div>
    );
  }

  const profile = buildOnboardingProfile(record);

  return (
    <div className="profile-page onboarding-profile-page">
      <header className="profile-page__header">
        <button
          className="profile-page__back"
          type="button"
          aria-label="Back to Onboarding"
          onClick={() => navigate(ROUTES.RECRUITMENT_ONBOARDING)}
        >
          <ArrowLeftIcon />
        </button>

        <div>
          <h1>{profile.identity.name} - Profile</h1>
          <p>
            View employee onboarding status, personal, educational and
            professional information
          </p>
        </div>

        <div className="profile-page__last-updated">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6h16M4 12h10M4 18h7" />
          </svg>
          <span>
            {profile.isPending
              ? `Expected joining: ${profile.lastUpdated}`
              : `Last updated: ${profile.lastUpdated}`}
          </span>
        </div>
      </header>

      <div className="profile-layout">
        <ProfileIdentityCard identity={profile.identity} />

        <section
          className="profile-sections"
          aria-label="Onboarding profile details"
        >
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
