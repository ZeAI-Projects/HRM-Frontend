import Modal from "../../ijp/components/Modal";
import { formatDate } from "../../ijp/utils/formatters";

export default function ReferralDetailsModal({ referral, job, onClose }) {
  return (
    <Modal
      title="Referral details"
      subtitle={`My Referral${referral.submittedAt ? ` · Submitted ${formatDate(referral.submittedAt)}` : ""}`}
      onClose={onClose}
      width={920}
    >
      <div className="ijp-summary ijp-summary--stack">
        <span className="ijp-label ijp-label--caps">Referred role</span>
        <p className="ijp-summary__line">
          {job
            ? [
                job.title,
                job.role,
                job.experience,
                job.location,
                job.employmentType,
              ]
                .filter(Boolean)
                .join(" · ")
            : "Role no longer available"}
        </p>
      </div>
      <section className="ijp-section">
        <h3>Candidate information</h3>
        <dl className="ijp-dl">
          <div>
            <dt>Candidate</dt>
            <dd>{referral.candidateName}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{referral.candidateEmail}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{referral.phone}</dd>
          </div>
          <div>
            <dt>Relationship</dt>
            <dd>{referral.relationship}</dd>
          </div>
        </dl>
      </section>
      <section className="ijp-section">
        <h3>Submitted referral</h3>
        <div className="ijp-answer">
          <span className="ijp-label ijp-label--caps">
            Why are they a good fit?
          </span>
          <p className="ijp-text">{referral.recommendationReason || "—"}</p>
          {referral.resumeName && (
            <span className="ijp-text">Resume: {referral.resumeName}</span>
          )}
        </div>
      </section>
      <div className="ijp-next">
        <span className="ijp-label ijp-label--caps">Next step</span>
        <p>
          {referral.lastUpdated ?? referral.submittedAt} ·{" "}
          {referral.updateNote ?? `Status: ${referral.status}`}
        </p>
      </div>
    </Modal>
  );
}
