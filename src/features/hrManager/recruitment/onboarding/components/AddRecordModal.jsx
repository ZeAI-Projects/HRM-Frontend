import { useState } from 'react';
import DateInput from '@/components/common/DateInput';
import Modal from '@/features/recruitment/ijp/components/Modal';
import { getErrorMessage } from '@/features/recruitment/ijp/services/ijpApi';
import { addRecord } from '../services/onboardingApi';
import { KINDS, validateRecord } from '../utils/validation';

const COPY = {
  onboarding: { title: 'Add Onboarding Record', subtitle: 'Add an employee to the onboarding process.' },
  probation: { title: 'Add Probation Record', subtitle: 'Add an employee to the probation records.' },
};

/** HR Manager: add a single onboarding / probation record. Duplicate employee IDs are rejected. */
export default function AddRecordModal({ kind, onClose, onSaved }) {
  const cfg = KINDS[kind];
  const [form, setForm] = useState({ employeeId: '', employeeName: '', role: '', joinedDate: '', status: cfg.statuses[0] });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: '' }));
    setSaveError('');
  };

  async function submit(e) {
    e.preventDefault();
    const found = validateRecord(kind, form);
    if (Object.keys(found).length) return setErrors(found);
    setBusy(true);
    setSaveError('');
    try {
      const record = await addRecord(kind, form);
      onSaved(record);
    } catch (err) {
      setSaveError(getErrorMessage(err));
      setBusy(false);
    }
  }

  const field = (key, label, input) => (
    <label className="ijp-field">
      <span className="ijp-label ijp-label--caps">{label} <i>*</i></span>
      {input}
      {errors[key] && <span className="ijp-error" role="alert">{errors[key]}</span>}
    </label>
  );

  return (
    <Modal
      title={COPY[kind].title}
      subtitle={COPY[kind].subtitle}
      width={560}
      onClose={busy ? undefined : onClose}
      closeOnBackdrop={!busy}
      footer={(
        <>
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="onb-add-form" className="ijp-btn ijp-btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Add'}</button>
        </>
      )}
    >
      <form id="onb-add-form" className="onb-form" onSubmit={submit} noValidate>
        {field('employeeId', 'Employee ID', (
          <input className={`ijp-input${errors.employeeId ? ' has-error' : ''}`} value={form.employeeId} onChange={update('employeeId')} placeholder="e.g. ZeAI1032" maxLength={20} autoFocus />
        ))}
        {field('employeeName', 'Employee Name', (
          <input className={`ijp-input${errors.employeeName ? ' has-error' : ''}`} value={form.employeeName} onChange={update('employeeName')} placeholder="Full name" maxLength={80} />
        ))}
        {field('role', cfg.roleLabel, (
          <input className={`ijp-input${errors.role ? ' has-error' : ''}`} value={form.role} onChange={update('role')} placeholder={kind === 'probation' ? 'e.g. QA Engineer' : 'e.g. Backend Engineer'} maxLength={80} />
        ))}
        {cfg.hasDate && field('joinedDate', 'Joined Date', (
          <DateInput type="date" className={`ijp-input${errors.joinedDate ? ' has-error' : ''}`} value={form.joinedDate} onChange={update('joinedDate')} />
        ))}
        {field('status', 'Status', (
          <select className={`ijp-input onb-select${errors.status ? ' has-error' : ''}`} value={form.status} onChange={update('status')}>
            {cfg.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        ))}
        {saveError && <p className="ijp-error" role="alert">{saveError}</p>}
      </form>
    </Modal>
  );
}
