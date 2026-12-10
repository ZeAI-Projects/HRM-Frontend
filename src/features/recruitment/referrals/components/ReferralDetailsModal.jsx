import Modal from "../../ijp/components/Modal";

export default function ReferralDetailsModal({ referral, job, onClose }) {
  return (
    <Modal
      title="Referral details"
      subtitle="Review your candidate referral and hiring progress."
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
        <h3>Referred position</h3>
        <div className="ijp-role-box">
          <strong>{job?.title ?? "Role no longer available"}</strong>
          {job && (
            <span>
              {job.role} · {job.location} · {job.employmentType}
            </span>
          )}
        </div>
      </section>
      {referral.lastUpdated && referral.updateNote && (
        <div className="ijp-summary ijp-summary--stack">
          <span className="ijp-label ijp-label--caps">Last updated</span>
          <p className="ijp-summary__sub">
            {referral.lastUpdated} · {referral.updateNote}
          </p>
        </div>
      )}
    </Modal>
  );
}
