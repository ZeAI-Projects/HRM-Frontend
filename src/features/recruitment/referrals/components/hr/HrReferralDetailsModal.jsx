import Modal from "../../../ijp/components/Modal";

/** HR view of one referral (design 75-1). Read-only. */
export default function HrReferralDetailsModal({ referral, onClose }) {
  return (
    <Modal
      title="Referral details"
      subtitle="Review the candidate referral and hiring progress."
      onClose={onClose}
      width={920}
    >
      <div className="ijp-summary ijp-summary--stack">
        <span className="ijp-label ijp-label--caps">Referral ID</span>
        <p className="ijp-summary__line">{referral.referralId}</p>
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
        <h3>Referred position</h3>
        <div className="ijp-role-box">
          <strong>{referral.jobTitle}</strong>
          <span>
            {[referral.role, referral.location, referral.employmentType].filter(Boolean).join(" · ")}
          </span>
        </div>
      </section>

      <div className="hr-last-updated">
        <strong>Last updated</strong>
        <span>
          {referral.lastUpdated} · {referral.updateNote}
        </span>
      </div>

      <section className="ijp-section">
        <h3>Submitted application</h3>
        <div className="ijp-answer">
          <span className="ijp-label ijp-label--caps">Why are you a good fit?</span>
          <p className="ijp-text">{referral.recommendationReason || "—"}</p>
          {referral.resumeName && <span className="ijp-link-btn">Resume: {referral.resumeName}</span>}
        </div>
      </section>
    </Modal>
  );
}
