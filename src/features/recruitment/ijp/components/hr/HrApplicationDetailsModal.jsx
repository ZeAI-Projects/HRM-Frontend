import Modal from '../Modal';
import { formatDate } from '../../utils/formatters';

/** HR view of one employee application (design 68-1). Read-only; Approve / Reject live in the row menu. */
export default function HrApplicationDetailsModal({ application: a, onClose }) {
  return (
    <Modal
      title={a.title}
      subtitle={`Application · Submitted ${formatDate(a.submittedAt)}`}
      onClose={onClose}
      width={920}
    >
      <div className="ijp-summary ijp-summary--stack">
        <span className="ijp-label ijp-label--caps">Applied role</span>
        <p className="ijp-summary__line">{[a.role, a.experience, a.location, a.employmentType].filter(Boolean).join(' · ')}</p>
      </div>

      <section className="ijp-section">
        <h3>Applicant profile</h3>
        <dl className="ijp-dl">
          <div><dt>Employee name</dt><dd>{a.applicant?.name || a.employeeName || '—'}</dd></div>
          <div><dt>Employee ID</dt><dd>{a.applicant?.employeeId || a.employeeId || '—'}</dd></div>
          <div><dt>Work email</dt><dd>{a.applicant?.email || '—'}</dd></div>
          <div><dt>Status</dt><dd>{a.status}</dd></div>
        </dl>
      </section>

      <section className="ijp-section">
        <h3>Submitted application</h3>
        <div className="ijp-answer">
          <span className="ijp-label ijp-label--caps">Why are you a good fit?</span>
          <p className="ijp-text">{a.fitStatement || '—'}</p>
          {a.resumeFileName && <span className="ijp-link-btn">Resume: {a.resumeFileName}</span>}
        </div>
      </section>
    </Modal>
  );
}
