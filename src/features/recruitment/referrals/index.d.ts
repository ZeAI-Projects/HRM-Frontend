import type { ComponentType } from "react";

export const JobReferralsPage: ComponentType<{
  onBack?: () => void;
  /** HR Executive only: adds the Referral Management tab. */
  canManage?: boolean;
}>;
