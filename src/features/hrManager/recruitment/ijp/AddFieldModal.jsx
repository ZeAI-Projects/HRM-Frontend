import { useState } from 'react';
import Modal from '@/features/recruitment/ijp/components/Modal';
import { ChevronDownIcon, CloseIcon, PlusIcon } from '@/features/recruitment/ijp/components/icons';

export const FIELD_TYPES = [
  { value: 'text', label: 'Text', options: false },
  { value: 'paragraph', label: 'Paragraph', options: false },
  { value: 'number', label: 'Number', options: false },
  { value: 'date', label: 'Date', options: false },
  { value: 'dropdown', label: 'Dropdown', options: true },
  { value: 'radio', label: 'Radio buttons', options: true },
  { value: 'checkbox', label: 'Checkboxes', options: true },
  { value: 'file', label: 'File upload', options: false },
];

export const typeLabel = (value) => FIELD_TYPES.find((t) => t.value === value)?.label ?? value;

/** "Add New Field" popup (design ijp_final_18): configure one supplementary field of a published posting. */
export default function AddFieldModal({ existingTitles = [], onClose, onAdd }) {
  const [form, setForm] = useState({
    title: '',
    type: 'dropdown',
    placeholder: '',
    helpText: '',
    required: false,
    options: ['', ''],
  });
  const [optionsOpen, setOptionsOpen] = useState(true);
  const [errors, setErrors] = useState({});

  const type = FIELD_TYPES.find((t) => t.value === form.type);
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const setOption = (index, value) => {
    setForm((f) => ({ ...f, options: f.options.map((o, i) => (i === index ? value : o)) }));
    setErrors((er) => ({ ...er, options: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const title = form.title.trim();
    if (!title) next.title = 'Enter a field title.';
    else if (title.length > 80) next.title = 'Keep the title under 80 characters.';
    else if (existingTitles.some((t) => t.trim().toLowerCase() === title.toLowerCase())) next.title = 'A field with this title already exists.';

    const options = form.options.map((o) => o.trim()).filter(Boolean);
    if (type.options) {
      if (options.length < 2) next.options = 'Add at least two options.';
      else if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) next.options = 'Options must be different from each other.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    onAdd({
      id: `field-${Date.now()}`,
      title,
      type: form.type,
      placeholder: form.placeholder.trim(),
      helpText: form.helpText.trim(),
      required: form.required,
      options: type.options ? options : [],
    });
  };

  return (
    <Modal
      title="Add New Field"
      subtitle="Configure a supplementary information field for the published Internal Job Posting."
      width={620}
      onClose={onClose}
      className="ijpm-field-modal"
    >
      <form className="ijpm-form" onSubmit={submit} noValidate id="ijpm-add-field">
        <div className="ijp-field">
          <label className="ijp-label" htmlFor="ijpm-field-title">Field Title <i>*</i></label>
          <input id="ijpm-field-title" className={`ijp-input${errors.title ? ' has-error' : ''}`} placeholder="Enter field title" value={form.title} onChange={set('title')} maxLength={100} aria-invalid={Boolean(errors.title)} autoFocus />
          {errors.title && <p className="ijp-error" role="alert">{errors.title}</p>}
        </div>

        <div className="ijp-field">
          <label className="ijp-label" htmlFor="ijpm-field-type">Data Type <i>*</i></label>
          <select id="ijpm-field-type" className="ijp-input ijpm-select" value={form.type} onChange={set('type')}>
            {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <p className="ijpm-hint">{FIELD_TYPES.length} supported data types are available.</p>
        </div>

        <div className="ijp-field">
          <label className="ijp-label" htmlFor="ijpm-field-placeholder">Placeholder Text</label>
          <input id="ijpm-field-placeholder" className="ijp-input" placeholder="Enter placeholder text" value={form.placeholder} onChange={set('placeholder')} maxLength={100} />
        </div>

        <div className="ijp-field">
          <label className="ijp-label" htmlFor="ijpm-field-help">Field Description / Help Text (Optional)</label>
          <textarea id="ijpm-field-help" className="ijp-input ijp-textarea" rows={3} placeholder="Add instructions or supporting information" value={form.helpText} onChange={set('helpText')} maxLength={300} />
        </div>

        <label className="ijpm-check ijpm-check--row">
          <span><input type="checkbox" checked={form.required} onChange={set('required')} /> <b>Required Field</b></span>
          <small>{form.required ? 'Applicants must answer' : 'Optional'}</small>
        </label>

        {type.options && (
          <div className="ijpm-options">
            <button type="button" className="ijpm-options__head" onClick={() => setOptionsOpen((o) => !o)} aria-expanded={optionsOpen}>
              <span>{type.label} Options</span>
              <ChevronDownIcon style={{ transform: optionsOpen ? 'rotate(180deg)' : undefined }} />
            </button>
            {optionsOpen && (
              <div className="ijpm-options__body">
                <p className="ijpm-hint">Define the choices available to the applicant.</p>
                {form.options.map((option, index) => (
                  <div className="ijpm-option" key={index}>
                    <input className="ijp-input" value={option} placeholder={`Option ${index + 1}`} aria-label={`Option ${index + 1}`} onChange={(e) => setOption(index, e.target.value)} maxLength={80} />
                    <button type="button" className="ijpm-icon-btn" aria-label={`Remove option ${index + 1}`} disabled={form.options.length <= 2} onClick={() => setForm((f) => ({ ...f, options: f.options.filter((_, i) => i !== index) }))}>
                      <CloseIcon width={14} height={14} />
                    </button>
                  </div>
                ))}
                {errors.options && <p className="ijp-error" role="alert">{errors.options}</p>}
                <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--sm ijpm-add-option" onClick={() => setForm((f) => ({ ...f, options: [...f.options, ''] }))}>
                  <PlusIcon width={14} height={14} /> Add Option
                </button>
              </div>
            )}
          </div>
        )}

        <div className="ijpm-form__actions">
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose}>Cancel</button>
          <button type="submit" className="ijp-btn ijp-btn--primary">Add Field</button>
        </div>
      </form>
    </Modal>
  );
}
