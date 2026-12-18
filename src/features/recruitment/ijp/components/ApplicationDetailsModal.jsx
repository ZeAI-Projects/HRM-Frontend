import { useState } from 'react';
import { hasHrWorkspace } from '@/features/authentication/roles';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import Modal from './Modal';
import { ErrorState, InlineLoading } from './StateViews';
import useAsync from '../hooks/useAsync';
import { downloadResume, fetchMyApplication, getErrorMessage } from '../services/ijpApi';
import { formatDate } from '../utils/formatters';

/** Design 48 */
export default function ApplicationDetailsModal({ application, onClose }) {
  const user = useCurrentUser();
  const { data, loading, error, retry } = useAsync(({ signal }) => fetchMyApplication(application.id, { signal }), application.id);
  const [downloadError, setDownloadError] = useState('');
  const baseApp = data ? { ...application, ...data } : application;
  const a =
    user.demoRole === 'team-lead' || hasHrWorkspace(user.demoRole)
      ? {
          ...baseApp,
          applicant: {
            ...baseApp.applicant,
            name: user.name,
            employeeId: user.id,
            email: user.email,
          },
        }
      : baseApp;

  const onDownload = async () => {
    setDownloadError('');
    try {
      await downloadResume(a.id, a.resumeFileName);
    } catch (err) {
      setDownloadError(getErrorMessage(err, 'Could not download the resume.'));
    }
  };

  return (
    <Modal title={a.title} subtitle={`My Application${a.submittedAt ? ` · Submitted ${formatDate(a.submittedAt)}` : ''}`} onClose={onClose} width={920}>
      {loading && <InlineLoading label="Loading application…" />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {!loading && !error && (
        <>
          <div className="ijp-summary ijp-summary--stack">
            <span className="ijp-label ijp-label--caps">Applied role</span>
            <p className="ijp-summary__line">{[a.role, a.experience, a.location, a.employmentType].filter(Boolean).join(' · ')}</p>
          </div>

          <section className="ijp-section">
            <h3>Applicant profile</h3>
            <dl className="ijp-dl">
              <div><dt>Employee name</dt><dd>{a.applicant?.name || '—'}</dd></div>
              <div><dt>Employee ID</dt><dd>{a.applicant?.employeeId || '—'}</dd></div>
              <div><dt>Work email</dt><dd>{a.applicant?.email || '—'}</dd></div>
            </dl>
          </section>

          <section className="ijp-section">
            <h3>Submitted application</h3>
            <div className="ijp-answer">
              <span className="ijp-label ijp-label--caps">Why are you a good fit?</span>
              <p className="ijp-text">{a.fitStatement || '—'}</p>
              {a.resumeFileName && (
                <button type="button" className="ijp-link-btn" onClick={onDownload}>Resume: {a.resumeFileName}</button>
              )}
              {downloadError && <p className="ijp-error" role="alert">{downloadError}</p>}
            </div>
          </section>

          <div className="ijp-next">
            <span className="ijp-label ijp-label--caps">Next step</span>
            <p>The HR team will contact you at your profile work email if there is an update.</p>
          </div>
        </>
      )}
    </Modal>
  );
}
