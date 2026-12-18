import { useRef, useState } from 'react';
import { hasHrWorkspace } from '@/features/authentication/roles';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import Modal from './Modal';
import { UploadIcon } from './icons';
import { ErrorState, InlineLoading } from './StateViews';
import useAsync from '../hooks/useAsync';
import { fetchEmployeeProfile, getErrorMessage, submitApplication } from '../services/ijpApi';
import { MAX_FIT_LENGTH, validateApplication, validateResume } from '../utils/validation';

/** Design 45. Profile fields are read-only and come from the backend. */
export default function ApplyModal({ job, onClose, onSuccess }) {
  const user = useCurrentUser();
  const profileState = useAsync(fetchEmployeeProfile, 'profile');
  const [form, setForm] = useState({ fitStatement: '', resume: null, confirmed: false });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  const profile =
    (user.demoRole === 'team-lead' || hasHrWorkspace(user.demoRole)) && profileState.data
      ? {
          ...profileState.data,
          name: user.name,
          employeeId: user.id,
          email: user.email,
        }
      : profileState.data;

  const update = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
    setSubmitError('');
  };

  const pickFile = (file) => {
    if (!file) return;
    const msg = validateResume(file);
    if (msg) {
      setForm((f) => ({ ...f, resume: null }));
      setErrors((e) => ({ ...e, resume: msg }));
    } else update({ resume: file });
  };

  const reset = () => {
    setForm({ fitStatement: '', resume: null, confirmed: false });
    setErrors({});
    setSubmitError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validateApplication(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitApplication(job.id, form);
      onSuccess({ job, email: profile?.email || result?.confirmationEmail });
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Could not submit your application. Please try again.'));
      setSubmitting(false);
    }
  };

  const profileReady = !!profile && !profileState.loading;

  return (
    <Modal
      title="Apply for an internal role"
      subtitle="Your employee details are pulled from your profile."
      onClose={submitting ? () => {} : onClose}
      closeOnBackdrop={false}
      width={920}
    >
      <form className="ijp-form" onSubmit={submit} noValidate>
        <p className="ijp-label ijp-label--caps">Applying for role</p>
        <div className="ijp-role-box">
          <strong>{job.title}</strong>
          <span>{[job.role, job.experience, job.location, job.employmentType].filter(Boolean).join(' · ')}</span>
        </div>

        {profileState.loading && <InlineLoading label="Loading your profile…" />}
        {profileState.error && <ErrorState message={profileState.error} onRetry={profileState.retry} />}
        {profileReady && (
          <div className="ijp-form__grid">
            <ReadOnly label="Employee name · from my profile" value={profile.name} />
            <ReadOnly label="Employee ID · from my profile" value={profile.employeeId} />
            <ReadOnly label="Work email · from my profile" value={profile.email} wide />
          </div>
        )}

        <label className="ijp-field">
          <span className="ijp-label ijp-label--caps">Why are you a good fit? <i>*</i></span>
          <textarea
            className={`ijp-input ijp-textarea${errors.fitStatement ? ' has-error' : ''}`}
            rows={4}
            maxLength={MAX_FIT_LENGTH + 200}
            value={form.fitStatement}
            onChange={(e) => update({ fitStatement: e.target.value })}
            aria-invalid={!!errors.fitStatement}
            placeholder="Share relevant experience and why you are interested in this role."
          />
          <span className="ijp-field__foot">
            {errors.fitStatement ? <span className="ijp-error" role="alert">{errors.fitStatement}</span> : <span />}
            <span className="ijp-counter">{form.fitStatement.length}/{MAX_FIT_LENGTH}</span>
          </span>
        </label>

        <div className="ijp-field">
          <span className="ijp-label ijp-label--caps">Attach resume <i>*</i></span>
          <div
            className={`ijp-drop${dragOver ? ' is-over' : ''}${errors.resume ? ' has-error' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files?.[0]); }}
          >
            <input ref={fileRef} id="ijp-resume" type="file" accept=".pdf,.docx" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
            <label htmlFor="ijp-resume" className="ijp-drop__label">
              <UploadIcon />
              <span className="ijp-drop__cta">{form.resume ? form.resume.name : 'Choose a PDF or DOCX resume'}</span>
              <span className="ijp-drop__hint">
                {form.resume ? `${(form.resume.size / 1024).toFixed(0)} KB · click to replace` : 'Maximum file size 5 MB'}
              </span>
            </label>
            {form.resume && (
              <button type="button" className="ijp-link-btn" onClick={() => { update({ resume: null }); if (fileRef.current) fileRef.current.value = ''; }}>Remove</button>
            )}
          </div>
          {errors.resume && <span className="ijp-error" role="alert">{errors.resume}</span>}
        </div>

        <div className="ijp-field">
          <label className="ijp-check">
            <input type="checkbox" checked={form.confirmed} onChange={(e) => update({ confirmed: e.target.checked })} />
            <span>I confirm my profile and application details are current. <i>*</i></span>
          </label>
          {errors.confirmed && <span className="ijp-error" role="alert">{errors.confirmed}</span>}
        </div>

        {submitError && <div className="ijp-banner ijp-banner--error" role="alert">{submitError}</div>}

        <div className="ijp-form__footer">
          <p className="ijp-note">A confirmation email will be sent to your profile work email after submission.</p>
          <div className="ijp-form__buttons">
            <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="ijp-btn ijp-btn--primary" disabled={submitting || !profileReady}>
              {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function ReadOnly({ label, value, wide }) {
  return (
    <div className={`ijp-field${wide ? ' ijp-field--wide' : ''}`}>
      <span className="ijp-label ijp-label--caps">{label}</span>
      <div className="ijp-readonly"><span>{value || '—'}</span><em>PROFILE</em></div>
    </div>
  );
}
