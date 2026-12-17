import type { ComponentType } from "react";

export const JobReferralsPage: ComponentType<{
  onBack?: () => void;
  /** HR Executive and HR Manager: adds the Referral Management tab. */
  canManage?: boolean;
  /** HR Manager only: create / edit / delete referral jobs and approve / reject referrals. */
  canPublish?: boolean;
}>;
