import JobPostingFormPage from "@/features/hrManager/recruitment/ijp/JobPostingFormPage";
import {
  createReferralJob,
  referralJobCodeFor,
  referralRoleOptions,
  saveReferralJobFields,
} from "@/features/hrManager/recruitment/referrals/referralJobManageApi";

/** Wording + data functions that turn the shared posting form into the referral job form. */
const REFERRAL_VARIANT = {
  createTitle: "Create Referral Job Posting",
  editTitle: "Edit Referral Job Posting",
  createSub: "Add role information, eligibility and a formatted job description.",
  editSub: "Edit and Add fields in existing referral Job application",
  editCardSub: "Published referral job template fields are read-only.",
  editHint:
    "Original referral job fields cannot be edited from this view. Add supplementary fields using Add Field.",
  published: { title: "Referral job post Published", message: "Your publish has been submitted." },
  edited: { title: "Referral job post Edited", message: "Your changes have been submitted." },
  roleOptions: referralRoleOptions,
  jobCodeFor: referralJobCodeFor,
  createPosting: createReferralJob,
  saveSupplementaryFields: saveReferralJobFields,
};

/** HR Manager: Create / Edit Referral Job Posting (designs ijp_final_16 – 21). */
export default function ReferralJobFormPage(props) {
  return <JobPostingFormPage {...props} variant={REFERRAL_VARIANT} />;
}
