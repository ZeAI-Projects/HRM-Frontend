import { useState } from "react";
import { rowActivationProps } from "@/utils/rowActivation";
import { formatShiftDays, formatShiftTime } from "../utils/configurationUtils";
import ConfigPagination from "./ConfigPagination";

const PAGE_SIZE = 10;

export default function ShiftTable({ shifts, onToggleStatus, onSelectShift }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(shifts.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = shifts.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const first = shifts.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const last = Math.min(current * PAGE_SIZE, shifts.length);

  return (
    <section className="config-card" aria-labelledby="shift-settings-title">
      <header className="config-card__header">
        <h2 id="shift-settings-title">Shift Settings</h2>
      </header>

      <div className="config-table-wrap">
        <table className="config-table config-table--shift">
          <thead>
            <tr>
              <th scope="col">Shift Name</th>
              <th scope="col">Start Time</th>
              <th scope="col">End Time</th>
              <th scope="col">Applicable Days</th>
              <th scope="col">Domain</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((shift) => {
              const isActive = shift.status === "Active";
              return (
                <tr
                  key={shift.id}
                  className={onSelectShift ? "config-row--clickable" : undefined}
                  {...(onSelectShift
                    ? rowActivationProps(
                        () => onSelectShift(shift),
                        `View and edit shift ${shift.name}`,
                      )
                    : {})}
                >
                  <th scope="row">{shift.name}</th>
                  <td>{formatShiftTime(shift.startTime)}</td>
                  <td>{formatShiftTime(shift.endTime)}</td>
                  <td>{formatShiftDays(shift.days)}</td>
                  <td>{shift.domain}</td>
                  <td>
                    {onToggleStatus ? (
                      <div className="config-toggle-cell">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`Toggle ${shift.name} status (${shift.status})`}
                          className={`config-toggle${isActive ? " is-active" : ""}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            onToggleStatus(shift.id);
                          }}
                        >
                          <span className="config-toggle__thumb" aria-hidden="true" />
                        </button>
                        <span
                          className={`config-toggle__label config-toggle__label--${shift.status.toLowerCase()}`}
                        >
                          {shift.status}
                        </span>
                      </div>
                    ) : (
                      <span
                        className={`config-status config-status--${shift.status.toLowerCase()}`}
                      >
                        {shift.status}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && <p className="config-empty">No shifts have been configured yet.</p>}
      </div>

      <footer className="config-card__footer">
        <div>
          <p>
            Showing {first}-{last} of {shifts.length} shift{shifts.length === 1 ? "" : "s"}
          </p>
          <p>Records per page: {PAGE_SIZE}</p>
        </div>
        <ConfigPagination page={current} totalPages={totalPages} label="Shift pages" onChange={setPage} />
      </footer>
    </section>
  );
}
