import { useState } from "react";
import { ArrowLeftIcon, ChevronDownIcon } from "@/assets/icons";
import HolidayMonthGroup from "../components/HolidayMonthGroup";
import {
  HOLIDAY_YEARS,
  MOCK_HOLIDAY_CALENDARS,
} from "../services/mockHolidayData";
import "../styles/holidays.css";

export default function HolidaysPage({ onBack }) {
  const [selectedYear, setSelectedYear] = useState(HOLIDAY_YEARS[0]);
  const calendar = MOCK_HOLIDAY_CALENDARS[selectedYear];

  return (
    <div className="holidays-page">
      <header className="holidays-page__header">
        <button
          className="holidays-page__back"
          type="button"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div className="holidays-page__heading">
          <h1>Holidays</h1>
          <p>View the company holiday calendar.</p>
        </div>
        <label className="holidays-page__year">
          <span className="sr-only">Holiday calendar year</span>
          <select
            value={selectedYear}
            onChange={(event) => setSelectedYear(Number(event.target.value))}
          >
            {HOLIDAY_YEARS.map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>
          <ChevronDownIcon />
        </label>
      </header>

      <section
        className="holiday-calendar"
        aria-labelledby="holiday-calendar-title"
      >
        {calendar ? (
          <>
            <header className="holiday-calendar__heading">
              <h2 id="holiday-calendar-title">
                Holiday Calendar {calendar.year}
              </h2>
              <p>Month-wise view</p>
            </header>

            <div className="holiday-calendar__months">
              {calendar.months.map((month) => (
                <HolidayMonthGroup key={month.name} month={month} />
              ))}
            </div>

            <footer className="holiday-calendar__summary">
              <p>{calendar.summaryLabel}</p>
              <p>
                Public: {calendar.publicHolidays} · Optional:{" "}
                {calendar.optionalHolidays}
              </p>
            </footer>
          </>
        ) : (
          <header className="holiday-calendar__heading">
            <h2 id="holiday-calendar-title">Holiday Calendar {selectedYear}</h2>
            <p>Calendar data is not available for this year.</p>
          </header>
        )}
      </section>
    </div>
  );
}
