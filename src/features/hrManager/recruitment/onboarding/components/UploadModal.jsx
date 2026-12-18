import { useRef, useState } from 'react';
import Modal from '@/features/recruitment/ijp/components/Modal';
import { UploadIcon } from '@/features/recruitment/ijp/components/icons';
import { getErrorMessage } from '@/features/recruitment/ijp/services/ijpApi';
import { importRecords } from '../services/onboardingApi';
import { CSV_COLUMNS, downloadCsv, rowsFromCsv, toCsv } from '../utils/csv';
import { KINDS } from '../utils/validation';

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 1000;

const SAMPLE = {
  onboarding: [{ employeeId: 'ZeAI2001', employeeName: 'Sample Employee', role: 'Backend Engineer', joinedDate: '2026-12-01', status: 'Pending' }],
  probation: [{ employeeId: 'ZeAI2001', employeeName: 'Sample Employee', role: 'QA Engineer', status: 'Under Probation' }],
};

/** HR Manager: bulk add records from a CSV file. Valid rows are saved, bad rows are listed and skipped. */
export default function UploadModal({ kind, onClose, onDone }) {
  const cfg = KINDS[kind];
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function pick(next) {
    setError('');
    if (!next) return setFile(null);
    if (!next.name.toLowerCase().endsWith('.csv')) { setFile(null); return setError('Only .csv files are allowed.'); }
    if (next.size > MAX_BYTES) { setFile(null); return setError('File size must be 2 MB or less.'); }
    setFile(next);
  }

  async function submit() {
    if (!file) return setError('Please choose a CSV file.');
    setBusy(true);
    setError('');
    try {
      const { rows, error: parseError } = rowsFromCsv(kind, await file.text());
      if (parseError) throw new Error(parseError);
      if (rows.length > MAX_ROWS) throw new Error(`Upload up to ${MAX_ROWS} rows at a time.`);
      onDone(await importRecords(kind, rows));
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  const columns = CSV_COLUMNS[kind].map(([label]) => label).join(', ');

  return (
    <Modal
      title={`Upload ${cfg.noun === 'onboarding' ? 'Onboarding' : 'Probation'} Records`}
      subtitle="Add several employees at once from a CSV file."
      width={560}
      onClose={busy ? undefined : onClose}
      closeOnBackdrop={!busy}
      footer={(
        <>
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className="ijp-btn ijp-btn--primary" onClick={submit} disabled={busy || !file}>{busy ? 'Uploading…' : 'Upload'}</button>
        </>
      )}
    >
      <div className="onb-form">
        <div className="ijp-field">
          <span className="ijp-label ijp-label--caps">CSV file <i>*</i></span>
          <div
            className={`ijp-drop${dragOver ? ' is-over' : ''}${error ? ' has-error' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); pick(e.dataTransfer.files?.[0]); }}
          >
            <input ref={fileRef} id="onb-csv" type="file" accept=".csv,text/csv" hidden onChange={(e) => pick(e.target.files?.[0])} />
            <label htmlFor="onb-csv" className="ijp-drop__label">
              <UploadIcon />
              <span className="ijp-drop__cta">{file ? file.name : 'Choose a CSV file'}</span>
              <span className="ijp-drop__hint">{file ? `${Math.max(1, Math.round(file.size / 1024))} KB · click to replace` : 'Maximum file size 2 MB'}</span>
            </label>
            {file && (
              <button type="button" className="ijp-link-btn" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }}>Remove</button>
            )}
          </div>
          {error && <span className="ijp-error" role="alert">{error}</span>}
        </div>
        <p className="ijp-note">
          Columns: {columns}.{cfg.hasDate ? ' Use YYYY-MM-DD for the joined date.' : ''} Rows with a missing value or an Employee ID that already exists are skipped.
        </p>
        <button type="button" className="ijp-link-btn" onClick={() => downloadCsv(`${kind}-records-template.csv`, toCsv(kind, SAMPLE[kind]))}>Download template</button>
      </div>
    </Modal>
  );
}
