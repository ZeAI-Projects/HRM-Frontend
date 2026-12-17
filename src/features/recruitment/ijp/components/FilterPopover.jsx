import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from './icons';
import DateInput from '@/components/common/DateInput';
import { validateDateRange } from '../utils/validation';
import { isDatePickerCalendarTarget } from '@/utils/datePicker';

/** Filter panel (design 43). Applies on "Apply", resets on "Clear". */
export default function FilterPopover({ filters, options, optionsLoading, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !isDatePickerCalendarTarget(e.target) && !e.target.closest('[data-ijp-filter-toggle]')) onClose();
    };
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const set = (k) => (e) => {
    setDraft((d) => ({ ...d, [k]: e.target.value }));
    setError('');
  };
  const setDate = (k) => (value) => {
    setDraft((d) => ({ ...d, [k]: value }));
    setError('');
  };

  const apply = () => {
    const msg = validateDateRange(draft);
    if (msg) return setError(msg);
    onApply(draft);
    onClose();
  };

  const clear = () => {
    setDraft({ startDate: '', endDate: '', location: '', role: '' });
    setError('');
    onClear();
    onClose();
  };

  return (
    <div className="ijp-filter" ref={ref} role="dialog" aria-label="Filter">
      <div className="ijp-filter__head">
        <h3>Filter</h3>
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--sm" onClick={onClose} aria-label="Close filter"><CloseIcon width={16} height={16} /></button>
      </div>
      <div className="ijp-filter__grid">
        <label className="ijp-field">
          <span className="ijp-label">Start Date</span>
          <DateInput type="date" className="ijp-input" aria-label="Start date" value={draft.startDate} max={draft.endDate || undefined} onChange={set('startDate')} onDateSelect={setDate('startDate')} />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">End Date</span>
          <DateInput type="date" className="ijp-input" aria-label="End date" value={draft.endDate} min={draft.startDate || undefined} onChange={set('endDate')} onDateSelect={setDate('endDate')} />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Location</span>
          <select className="ijp-input" value={draft.location} onChange={set('location')} disabled={optionsLoading}>
            <option value="">{optionsLoading ? 'Loading…' : 'Select'}</option>
            {options.locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Role</span>
          <select className="ijp-input" value={draft.role} onChange={set('role')} disabled={optionsLoading}>
            <option value="">{optionsLoading ? 'Loading…' : 'Select'}</option>
            {options.roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="ijp-error" role="alert">{error}</p>}
      <div className="ijp-filter__actions">
        <button type="button" className="ijp-btn ijp-btn--outline" onClick={clear}>Clear</button>
        <button type="button" className="ijp-btn ijp-btn--primary" onClick={apply}>Apply</button>
      </div>
    </div>
  );
}
