import Modal from './Modal';
import { ErrorState, InlineLoading } from './StateViews';
import useAsync from '../hooks/useAsync';
import { fetchJobPosting } from '../services/ijpApi';
import { formatDate } from '../utils/formatters';

const DEFAULT_NOTE =
  'Your name, employee ID, email, skills, and certificates will be included in the application.';

/** Design 44. Fetches the full posting (description, responsibilities, requirements). */
export default function JobDetailsModal({
  job,
  onClose,
  onApply,
  onEdit,
  onDelete,
  actionLabel = 'Apply Now',
  preloaded = false,
  note = DEFAULT_NOTE,
}) {
  const { data, loading, error, retry } = useAsync(
    ({ signal }) => (preloaded ? Promise.resolve(job) : fetchJobPosting(job.id, { signal })),
    `${job.id}:${preloaded}`,
  );
  const d = data ? { ...job, ...data } : job;

  return (
    <Modal
      title={job.title}
      subtitle="Internal Job Posting · Role details"
      onClose={onClose}
      headerActions={
        (onDelete || onEdit) && (
          <>
            {onDelete && (
              <button
                type="button"
                className="ijp-btn ijp-btn--sm ijp-modal__head-btn--danger"
                onClick={() => onDelete(d)}
              >
                Delete
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                className="ijp-btn ijp-btn--sm ijp-btn--soft"
                onClick={() => onEdit(d)}
              >
                Edit
              </button>
            )}
          </>
        )
      }
      footer={
        <>
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose}>Back</button>
          {onApply && (
            <button type="button" className="ijp-btn ijp-btn--primary" onClick={() => onApply(d)} disabled={loading || !!error || d.hasApplied}>
              {d.hasApplied ? 'Already Applied' : actionLabel}
            </button>
          )}
        </>
      }
    >
      <div className="ijp-summary">
        <div>
          <p className="ijp-summary__line">
            {[d.role, d.location, d.employmentType, d.experience && `${d.experience}`].filter(Boolean).join(' · ')}
          </p>
          <p className="ijp-summary__sub">Applications close {formatDate(d.expiresAt)}</p>
        </div>
        <div className="ijp-chips">
          {(d.skills || []).map((s) => <span key={`s-${s}`} className="ijp-chip ijp-chip--purple">{s}</span>)}
          {(d.certificates || []).map((c) => <span key={`c-${c}`} className="ijp-chip ijp-chip--green">{c}</span>)}
        </div>
      </div>

      {loading && <InlineLoading label="Loading role details…" />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {!loading && !error && (
        <>
          {d.description && <Section title="About the role"><p className="ijp-text">{d.description}</p></Section>}
          {d.responsibilities?.length > 0 && <Section title="Key responsibilities"><BulletList items={d.responsibilities} /></Section>}
          {d.requirements?.length > 0 && <Section title="Requirements"><BulletList items={d.requirements} /></Section>}
          {note && <p className="ijp-note">{note}</p>}
        </>
      )}
    </Modal>
  );
}

const Section = ({ title, children }) => (
  <section className="ijp-section"><h3>{title}</h3>{children}</section>
);
const BulletList = ({ items }) => (
  <ul className="ijp-bullets">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
);
