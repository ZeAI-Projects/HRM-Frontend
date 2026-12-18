import { useEffect, useRef, useState } from "react";
import DateInput from "@/components/common/DateInput";
import { CloseIcon } from "@/features/recruitment/ijp/components/icons";
import { validateDateRange } from "@/features/recruitment/ijp/utils/validation";
import { FEEDBACK_STATUSES } from "@/features/hrExecutive/recruitment/training/mockTeamTrainingData";

const EMPTY = { startDate: "", endDate: "", status: "" };

/** Filter panel for the Team Training table (design 79-11): date range + feedback status. */
export default function TeamTrainingFilterPopover({ filters, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState({ ...EMPTY, ...filters });
  const [error, setError] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest("[data-ijp-filter-toggle]")) onClose();
    };
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const set = (key) => (e) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    setError("");
  };

  function apply() {
    const message = validateDateRange(draft);
    if (message) return setError(message);
    onApply(draft);
    onClose();
  }

  function clear() {
    setDraft(EMPTY);
    setError("");
    onClear();
    onClose();
  }

  return (
    <div className="ijp-filter" ref={ref} role="dialog" aria-label="Filter">
      <div className="ijp-filter__head">
        <h3>Filter</h3>
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--sm" onClick={onClose} aria-label="Close filter">
          <CloseIcon width={16} height={16} />
        </button>
      </div>
      <div className="ijp-filter__grid">
        <label className="ijp-field">
          <span className="ijp-label">Start Date</span>
          <DateInput type="date" className="ijp-input" value={draft.startDate} onChange={set("startDate")} />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">End Date</span>
          <DateInput type="date" className="ijp-input" value={draft.endDate} min={draft.startDate || undefined} onChange={set("endDate")} />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Feedback Status</span>
          <select className="ijp-input" value={draft.status} onChange={set("status")}>
            <option value="">Select</option>
            {FEEDBACK_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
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
