import { useMemo, useState } from "react";
import { rowActivationProps } from "@/utils/rowActivation";
import { HOLIDAY_YEARS } from "../services/mockConfigurationData";
import { formatHolidayDate } from "../utils/configurationUtils";
import ConfigPagination from "./ConfigPagination";

const PAGE_SIZE = 10;

export default function HolidayTable({
  holidays,
  year,
  onYearChange,
  searchTerm,
  onSearchChange,
  onSelectHoliday,
}) {
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return holidays
      .filter((holiday) => holiday.date.startsWith(`${year}-`))
      .filter((holiday) => !query || holiday.name.toLowerCase().includes(query))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [holidays, year, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const first = rows.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const last = Math.min(current * PAGE_SIZE, rows.length);

  return (
    <section className="config-card" aria-labelledby="holiday-calendar-title">
      <header className="config-card__header">
        <h2 id="holiday-calendar-title">Holiday Calendar</h2>
        <div className="config-card__tools">
          <label className="config-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.2 4.2" />
            </svg>
            <input
              type="search"
              aria-label="Search holidays"
              placeholder="Search holidays"
              value={searchTerm}
              onChange={(event) => {
                onSearchChange(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <label className="config-year">
            <span className="sr-only">Calendar year</span>
            <select
              value={year}
              onChange={(event) => {
                onYearChange(Number(event.target.value));
                setPage(1);
              }}
            >
              {HOLIDAY_YEARS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="config-table-wrap">
        <table className="config-table config-table--holiday">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Holiday Name</th>
              <th scope="col">Holiday Type</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((holiday) => (
              <tr
                key={holiday.id}
                className={onSelectHoliday ? "config-row--clickable" : undefined}
                {...(onSelectHoliday
                  ? rowActivationProps(
                      () => onSelectHoliday(holiday),
                      `View and edit holiday ${holiday.name}`,
                    )
                  : {})}
              >
                <td>{formatHolidayDate(holiday.date)}</td>
                <th scope="row">{holiday.name}</th>
                <td className="is-muted">{holiday.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="config-empty">
            {searchTerm
              ? "No holidays match your search."
              : `No holidays have been added for ${year}.`}
          </p>
        )}
      </div>

      <footer className="config-card__footer">
        <div>
          <p>
            Showing {first}-{last} of {rows.length} holiday{rows.length === 1 ? "" : "s"}
          </p>
          <p>Calendar year: {year}</p>
        </div>
        <ConfigPagination page={current} totalPages={totalPages} label="Holiday pages" onChange={setPage} />
      </footer>
    </section>
  );
}
