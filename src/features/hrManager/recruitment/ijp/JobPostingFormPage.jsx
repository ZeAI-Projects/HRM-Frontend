import { useMemo, useState } from 'react';
import '@/features/hrManager/recruitment/ijp/manage.css';
import { ArrowLeftIcon, PlusIcon, CloseIcon } from '@/features/recruitment/ijp/components/icons';
import RichTextEditor from './RichTextEditor';
import AddFieldModal, { typeLabel } from './AddFieldModal';
import NoticeModal from './NoticeModal';
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_RANGES,
  LOCATION_OPTIONS,
  createPosting,
  jobCodeFor,
  roleOptions,
  saveSupplementaryFields,
} from '@/features/hrManager/recruitment/ijp/ijpManageApi';
import { getErrorMessage } from '@/features/recruitment/ijp/services/ijpApi';
import { formatDate } from '@/features/recruitment/ijp/utils/formatters';

/** Wording and data functions for the IJP form; the referral form passes its own `variant`. */
const IJP_VARIANT = {
  createTitle: 'Create Internal Job Posting',
  editTitle: 'Edit Internal Job Posting',
  createSub: 'Add role information, eligibility and a formatted job description.',
  editSub: 'Edit and Add fields in existing IJP application',
  editCardSub: 'Published IJP template fields are read-only.',
  editHint: 'Original IJP fields cannot be edited from this view. Add supplementary fields using Add Field.',
  published: { title: 'IJP Published', message: 'Your publish has been submitted.' },
  edited: { title: 'IJP Fields Configured', message: 'Your changes have been submitted.' },
  roleOptions,
  jobCodeFor,
  createPosting,
  saveSupplementaryFields,
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  title: '',
  role: '',
  location: '',
  employmentType: 'Full-time',
  experience: '',
  openings: '',
  expiresAt: '',
  skills: '',
  summary: '',
  descriptionHtml: '',
  description: '',
  eligibility: true,
};

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Enter a job title.';
  else if (v.title.trim().length > 100) e.title = 'Keep the title under 100 characters.';
  if (!v.role) e.role = 'Select a role.';
  if (!v.location) e.location = 'Select a work location.';
  if (!v.employmentType) e.employmentType = 'Select an employment type.';
  if (!v.experience) e.experience = 'Select an experience range.';
  const openings = Number(v.openings);
  if (v.openings === '') e.openings = 'Enter the number of openings.';
  else if (!Number.isInteger(openings) || openings < 1 || openings > 999) e.openings = 'Enter a whole number from 1 to 999.';
  if (!v.expiresAt) e.expiresAt = 'Choose an application deadline.';
  else if (v.expiresAt < todayIso()) e.expiresAt = 'The deadline cannot be in the past.';
  if (v.summary.length > 300) e.summary = 'Keep the summary under 300 characters.';
  if (!v.description.trim()) e.description = 'Write the role overview and responsibilities.';
  return e;
}

function Field({ id, label, required, error, children, wide }) {
  return (
    <div className={`ijp-field${wide ? ' ijp-field--wide' : ''}`}>
      <label className="ijp-label" htmlFor={id}>{label}{required && <> <i>*</i></>}</label>
      {children}
      {error && <p className="ijp-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

/**
 * Create / Edit Internal Job Posting (designs ijp_final_13 / 15 and ijp_final_10 / 14 / 18).
 * - create: every field is editable, "Publish" adds the posting.
 * - edit:   published template fields are read-only; only supplementary fields can be added ("Add Fields").
 */
export default function JobPostingFormPage({ mode, posting, onBack, onDone, variant = IJP_VARIANT }) {
  const isEdit = mode === 'edit';
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [extraFields, setExtraFields] = useState(posting?.extraFields ?? []);
  const [addingField, setAddingField] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState(null);
  const roles = useMemo(() => variant.roleOptions(), [variant]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const inputProps = (key, label) => ({
    id: `ijpm-${key}`,
    className: `ijp-input${errors[key] ? ' has-error' : ''}`,
    value: values[key],
    onChange: set(key),
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `ijpm-${key}-error` : undefined,
    'aria-label': label,
  });

  async function publish(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`ijpm-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      await variant.createPosting({
        title: values.title.trim(),
        role: values.role,
        location: values.location,
        employmentType: values.employmentType,
        experience: values.experience,
        openings: Number(values.openings),
        expiresAt: values.expiresAt,
        skills: values.skills.split(',').map((s) => s.trim()).filter(Boolean),
        summary: values.summary.trim(),
        description: values.description,
        descriptionHtml: values.descriptionHtml,
        eligibilityRequired: values.eligibility,
        extraFields,
      });
      setNotice(variant.published);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function applyChanges() {
    setSaving(true);
    setSaveError('');
    try {
      await variant.saveSupplementaryFields(posting.id, extraFields);
      setNotice(variant.edited);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const extraFieldsList = extraFields.length > 0 && (
    <div className="ijp-field ijp-field--wide ijpm-extra">
      <span className="ijp-label">Supplementary fields</span>
      <ul className="ijpm-extra__list">
        {extraFields.map((f) => (
          <li key={f.id}>
            <span><b>{f.title}</b> · {typeLabel(f.type)}{f.required ? ' · Required' : ''}{f.options?.length ? ` · ${f.options.join(', ')}` : ''}</span>
            <button type="button" className="ijpm-icon-btn" aria-label={`Remove ${f.title}`} onClick={() => setExtraFields((list) => list.filter((x) => x.id !== f.id))}>
              <CloseIcon width={14} height={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  const ro = (label, value, wide) => (
    <div className={`ijp-field${wide ? ' ijp-field--wide' : ''}`}>
      <span className="ijp-label">{label}</span>
      <div className="ijpm-readonly" aria-readonly="true">{value || '—'}</div>
    </div>
  );

  return (
    <div className="ijp ijpm">
      <header className="ijp-header">
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg" onClick={onBack} aria-label="Go back">
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">{isEdit ? variant.editTitle : variant.createTitle}</h1>
          <p className="ijp-header__sub">{isEdit ? variant.editSub : variant.createSub}</p>
        </div>
      </header>

      <form className="ijpm-card" onSubmit={isEdit ? (e) => { e.preventDefault(); applyChanges(); } : publish} noValidate>
        <div className="ijpm-card__head">
          <div>
            <h2 className="ijpm-card__title">{isEdit ? 'Job Information' : 'Job information'}</h2>
            <p className="ijpm-card__sub">{isEdit ? variant.editCardSub : <>Fields marked with <i>*</i> are required.</>}</p>
          </div>
          <button type="button" className="ijp-btn ijp-btn--primary ijp-btn--sm ijpm-add-fields" onClick={() => setAddingField(true)}>
            <PlusIcon width={16} height={16} /> Add Fields
          </button>
        </div>

        {isEdit ? (
          <div className="ijpm-grid">
            {ro('Job Title *', posting.title)}
            {ro('Role *', posting.role)}
            {ro('Job Code', variant.jobCodeFor(posting))}
            {ro('Work Location *', posting.location)}
            {ro('Employment Type *', posting.employmentType)}
            {ro('Experience Range *', posting.experience)}
            {ro('Number of Openings *', posting.openings ?? '—')}
            {ro('Application Deadline *', formatDate(posting.expiresAt))}
            {ro('Required skills', (posting.skills || []).join(', '), true)}
            {ro('Job Summary', posting.summary || posting.description, true)}
            <div className="ijp-field ijp-field--wide">
              <span className="ijp-label">Job description <i>*</i></span>
              {posting.descriptionHtml ? (
                <RichTextReadOnly html={posting.descriptionHtml} />
              ) : (
                <div className="ijpm-readonly ijpm-readonly--tall">
                  {[posting.description, ...(posting.responsibilities || []), ...(posting.requirements || [])].filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
                </div>
              )}
            </div>
            <div className="ijp-field ijp-field--wide">
              <label className="ijpm-check">
                <input type="checkbox" checked={posting.eligibilityRequired !== false} readOnly disabled /> <b>Eligibility Criteria</b>
              </label>
              <p className="ijpm-hint ijpm-hint--indent">Applicants must meet the experience and role requirements listed above.</p>
            </div>

            {extraFieldsList}
          </div>
        ) : (
          <div className="ijpm-grid">
            <Field id="ijpm-title" label="Job title" required error={errors.title}>
              <input {...inputProps('title', 'Job title')} placeholder="e.g. Senior Data Analyst" maxLength={120} />
            </Field>
            <Field id="ijpm-role" label="Role" required error={errors.role}>
              <select {...inputProps('role', 'Role')} className={`ijp-input ijpm-select${errors.role ? ' has-error' : ''}`}>
                <option value="">Select role</option>
                {roles.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field id="ijpm-jobCode" label="Job code">
              <input id="ijpm-jobCode" className="ijp-input" value="" placeholder="Auto-generated" readOnly disabled />
            </Field>
            <Field id="ijpm-location" label="Work location" required error={errors.location}>
              <select {...inputProps('location', 'Work location')} className={`ijp-input ijpm-select${errors.location ? ' has-error' : ''}`}>
                <option value="">Select location</option>
                {LOCATION_OPTIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
            <Field id="ijpm-employmentType" label="Employment type" required error={errors.employmentType}>
              <select {...inputProps('employmentType', 'Employment type')} className={`ijp-input ijpm-select${errors.employmentType ? ' has-error' : ''}`}>
                {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field id="ijpm-experience" label="Experience range" required error={errors.experience}>
              <select {...inputProps('experience', 'Experience range')} className={`ijp-input ijpm-select${errors.experience ? ' has-error' : ''}`}>
                <option value="">Select experience</option>
                {EXPERIENCE_RANGES.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </Field>
            <Field id="ijpm-openings" label="Number of openings" required error={errors.openings}>
              <input {...inputProps('openings', 'Number of openings')} type="number" min="1" max="999" inputMode="numeric" placeholder="2" />
            </Field>
            <Field id="ijpm-expiresAt" label="Application deadline" required error={errors.expiresAt}>
              <input {...inputProps('expiresAt', 'Application deadline')} type="date" min={todayIso()} />
            </Field>
            <Field id="ijpm-skills" label="Required skills" wide>
              <input {...inputProps('skills', 'Required skills')} placeholder="Python, SQL, Power BI" />
            </Field>
            <Field id="ijpm-summary" label="Job summary" wide error={errors.summary}>
              <textarea {...inputProps('summary', 'Job summary')} className={`ijp-input ijp-textarea${errors.summary ? ' has-error' : ''}`} rows={3} placeholder="Briefly explain the role and its purpose." />
            </Field>
            <Field id="ijpm-description" label="Job description" required wide error={errors.description}>
              <RichTextEditor
                id="ijpm-description"
                placeholder="Write the role overview and responsibilities…"
                invalid={Boolean(errors.description)}
                describedBy={errors.description ? 'ijpm-description-error' : undefined}
                onChange={({ html, text }) => {
                  setValues((v) => ({ ...v, descriptionHtml: html, description: text }));
                  setErrors((er) => ({ ...er, description: undefined }));
                }}
              />
            </Field>
            <div className="ijp-field ijp-field--wide">
              <label className="ijpm-check">
                <input type="checkbox" checked={values.eligibility} onChange={set('eligibility')} /> Define eligibility criteria for internal employees
              </label>
            </div>
            {extraFieldsList}
          </div>
        )}

        {saveError && <p className="ijp-error ijpm-save-error" role="alert">{saveError}</p>}

        <div className="ijpm-card__foot">
          {isEdit && <p className="ijpm-hint">{variant.editHint}</p>}
          <div className="ijpm-card__actions">
            <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--lg ijpm-btn" onClick={onBack} disabled={saving}>Close</button>
            <button type="submit" className="ijp-btn ijp-btn--primary ijp-btn--lg ijpm-btn" disabled={saving}>
              {saving ? (isEdit ? 'Applying…' : 'Publishing…') : isEdit ? 'Apply' : 'Publish'}
            </button>
          </div>
        </div>
      </form>

      {addingField && (
        <AddFieldModal
          existingTitles={extraFields.map((f) => f.title)}
          onClose={() => setAddingField(false)}
          onAdd={(field) => { setExtraFields((list) => [...list, field]); setAddingField(false); }}
        />
      )}
      {notice && <NoticeModal {...notice} onClose={() => { setNotice(null); onDone(); }} />}
    </div>
  );
}

/** Sanitised HTML written by the editor (see utils/richText). */
function RichTextReadOnly({ html }) {
  return <div className="ijpm-readonly ijpm-readonly--tall ijpm-rich" dangerouslySetInnerHTML={{ __html: html }} />;
}
