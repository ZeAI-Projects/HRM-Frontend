import { useState } from "react";
import Modal from "@/features/recruitment/ijp/components/Modal";
import { formatDate } from "@/features/recruitment/ijp/utils/formatters";
import { MOCK_REFERRAL_JOBS } from "@/features/recruitment/referrals/services/mockReferralData";
import "@/features/recruitment/referrals/styles/referrals.css";
import "@/features/hrManager/recruitment/ijp/manage.css";

/**
 * Referral details popup for the HR roles (My Referrals and Referral Management). Read-only.
 * `label` is the subtitle prefix, e.g. "My Referral" · Submitted 20 Jul 2026.
 * `onDecide(status)` (HR Manager, Referral Management) adds Reject / Approve for pending referrals.
 */
export default function HrReferralDetailsModal({ referral, onClose, label = "Referral", onDecide }) {
  const [busy, setBusy] = useState(false);
  const decidable = Boolean(onDecide) && referral.status === "Pending";
  const decide = async (status) => {
    setBusy(true);
    await onDecide(status);
    setBusy(false);
  };
  const job = MOCK_REFERRAL_JOBS.find((item) => item.id === referral.jobId);
  const roleLine = [
    referral.jobTitle ?? job?.title,
    referral.role ?? job?.role,
    job?.experience,
    referral.location ?? job?.location,
    referral.employmentType ?? job?.employmentType,
  ].filter((part) => part && part !== "—");
  const nextStep = `${referral.lastUpdated ?? formatDate(referral.submittedAt)} · ${
    referral.updateNote ?? `Status: ${referral.status}`
  }`;

  return (
    <Modal
      title="Referral details"
      subtitle={`${label} · Submitted ${formatDate(referral.submittedAt)}`}
      onClose={onClose}
      width={920}
      footer={
        decidable ? (
          <div className="ijpm-decision">
            <button type="button" className="ijp-btn ijpm-btn--reject" disabled={busy} onClick={() => decide("Rejected")}>Reject</button>
            <button type="button" className="ijp-btn ijpm-btn--approve" disabled={busy} onClick={() => decide("Approved")}>Approve</button>
          </div>
        ) : undefined
      }
    >
      <div className="ijp-summary ijp-summary--stack referral-role-box">
        <span className="ijp-label ijp-label--caps">Referred role</span>
        <p className="ijp-summary__line">{roleLine.join(" · ") || "Role no longer available"}</p>
      </div>

      <section className="ijp-section">
        <h3>Candidate information</h3>
        <dl className="ijp-dl">
          <div><dt>Candidate</dt><dd>{referral.candidateName}</dd></div>
          <div><dt>Email</dt><dd>{referral.candidateEmail}</dd></div>
          <div><dt>Phone</dt><dd>{referral.phone}</dd></div>
          <div><dt>Relationship</dt><dd>{referral.relationship}</dd></div>
        </dl>
      </section>

      <section className="ijp-section">
        <h3>Submitted referral</h3>
        <div className="ijp-answer">
          <span className="ijp-label ijp-label--caps">Why are you a good fit?</span>
          <p className="ijp-text">{referral.recommendationReason || "—"}</p>
          {referral.resumeName && <p className="ijp-text">Resume: {referral.resumeName}</p>}
        </div>
      </section>

      <div className="referral-next-step">
        <span className="ijp-label ijp-label--caps">Next step</span>
        <p className="ijp-text">{nextStep}</p>
      </div>
    </Modal>
  );
}
