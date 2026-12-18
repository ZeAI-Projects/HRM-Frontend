import { useEffect, useRef, useState } from 'react';
import DateInput from '@/components/common/DateInput';
import { CloseIcon } from '@/features/recruitment/ijp/components/icons';
import { validateDateRange } from '@/features/recruitment/ijp/utils/validation';

const EMPTY = { startDate: '', endDate: '', location: '', role: '', status: '' };

/**
 * Filter panel for the Onboarding / Probation tables (same look and behaviour as the IJP filter:
 * applies on "Apply", resets on "Clear"). `showDates` adds the Joined-date range (onboarding only).
 * Props match what ListCard passes to its FilterComponent.
 */
export default function RecordsFilterPopover({ filters, options, optionsLoading, onApply, onClear, onClose, showDates = false }) {
  const [draft, setDraft] = useState({ ...EMPTY, ...filters });
  const [error, setError] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest('[data-ijp-filter-toggle]')) onClose();
    };
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const set = (key) => (e) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    setError('');
  };

  const apply = () => {
    const message = showDates ? validateDateRange(draft) : '';
    if (message) return setError(message);
    onApply(draft);
    onClose();
  };

  const clear = () => {
    setDraft(EMPTY);
    setError('');
    onClear();
    onClose();
  };

  const roles = options.roles ?? [];
  const statuses = options.statuses ?? [];

  return (
    <div className="ijp-filter" ref={ref} role="dialog" aria-label="Filter">
      <div className="ijp-filter__head">
        <h3>Filter</h3>
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--sm" onClick={onClose} aria-label="Close filter"><CloseIcon width={16} height={16} /></button>
      </div>
      <div className="ijp-filter__grid">
        {showDates && (
          <>
            <label className="ijp-field">
              <span className="ijp-label">Joined From</span>
              <DateInput type="date" className="ijp-input" value={draft.startDate} onChange={set('startDate')} />
            </label>
            <label className="ijp-field">
              <span className="ijp-label">Joined To</span>
              <DateInput type="date" className="ijp-input" value={draft.endDate} min={draft.startDate || undefined} onChange={set('endDate')} />
            </label>
          </>
        )}
        <label className="ijp-field">
          <span className="ijp-label">Role</span>
          <select className="ijp-input" value={draft.role ?? ''} onChange={set('role')} disabled={optionsLoading}>
            <option value="">{optionsLoading ? 'Loading…' : 'Select'}</option>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Status</span>
          <select className="ijp-input" value={draft.status ?? ''} onChange={set('status')} disabled={optionsLoading}>
            <option value="">{optionsLoading ? 'Loading…' : 'Select'}</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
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

/** Stable per-tab wrappers (ListCard instantiates the component itself, so these must not be created inline). */
export const OnboardingFilterPopover = (props) => <RecordsFilterPopover {...props} showDates />;
export const ProbationFilterPopover = (props) => <RecordsFilterPopover {...props} />;
