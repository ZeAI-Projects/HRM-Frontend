import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon } from "@/assets/icons";
import { PlusIcon } from "@/features/recruitment/ijp/components/icons";
import { DownloadTrayIcon, UploadTrayIcon } from "@/features/hrManager/recruitment/onboarding/components/icons";
import HolidayTable from "../components/HolidayTable";
import ShiftTable from "../components/ShiftTable";
import {
  DEFAULT_HOLIDAY_YEAR,
  MOCK_HOLIDAYS,
  MOCK_SHIFTS,
} from "../services/mockConfigurationData";
import {
  HOLIDAY_COLUMNS,
  SHIFT_COLUMNS,
  downloadCsv,
  holidaysFromRows,
  importSummary,
  parseCsv,
  shiftsFromRows,
  toCsv,
} from "../utils/configurationUtils";
import "../styles/configuration.css";
import AddHolidayPage from "./AddHolidayPage";
import AddShiftPage from "./AddShiftPage";

const TABS = [
  { key: "shift", label: "Shift Configuration" },
  { key: "holiday", label: "Holiday Configuration" },
];

const COPY = {
  shift: {
    title: "Shift Configuration",
    subtitle: "Manage employee work shifts and their schedules.",
  },
  holiday: {
    title: "Holiday Configuration",
    subtitle: "Manage and maintain the organisation's holiday calendar.",
  },
};

/** Shift + Holiday configuration (HR Manager). `initialTab` lets two routes share this page. */
export default function ConfigurationPage({ initialTab = "shift", onBack, onTabChange }) {
  const [tab, setTab] = useState(initialTab);
  const [view, setView] = useState("list"); // "list" | "add"
  const [shifts, setShifts] = useState(MOCK_SHIFTS);
  const [holidays, setHolidays] = useState(MOCK_HOLIDAYS);
  const [year, setYear] = useState(DEFAULT_HOLIDAY_YEAR);
  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState(null); // { tone: "success" | "error", text }
  const fileInput = useRef(null);

  // The tab follows the route (flyout menu links switch between shift and holiday).
  useEffect(() => {
    setTab(initialTab);
    setView("list");
    setNotice(null);
  }, [initialTab]);

  function changeTab(next) {
    setTab(next);
    setNotice(null);
    onTabChange?.(next);
  }

  function saveHoliday(holiday) {
    setHolidays((current) => [...current, holiday]);
    setYear(Number(holiday.date.slice(0, 4)));
    setSearchTerm("");
    setNotice({ tone: "success", text: `Holiday "${holiday.name}" was added.` });
    setView("list");
  }

  function saveShift(shift) {
    setShifts((current) => [...current, shift]);
    setNotice({ tone: "success", text: `Shift "${shift.name}" was added.` });
    setView("list");
  }

  function exportCsv() {
    if (tab === "holiday") {
      const rows = holidays
        .filter((holiday) => holiday.date.startsWith(`${year}-`))
        .sort((a, b) => a.date.localeCompare(b.date));
      downloadCsv(`holidays-${year}.csv`, toCsv(HOLIDAY_COLUMNS, rows));
    } else {
      downloadCsv("shifts.csv", toCsv(SHIFT_COLUMNS, shifts));
    }
  }

  async function importCsv(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setNotice({ tone: "error", text: "Upload a .csv file." });
      return;
    }
    const table = parseCsv(await file.text());
    const isHoliday = tab === "holiday";
    const result = isHoliday
      ? holidaysFromRows(table, holidays)
      : shiftsFromRows(table, shifts);

    if (result.error) {
      setNotice({ tone: "error", text: result.error });
      return;
    }
    if (isHoliday) {
      setHolidays((current) => [...current, ...result.records]);
      if (result.records[0]) setYear(Number(result.records[0].date.slice(0, 4)));
    } else {
      setShifts((current) => [...current, ...result.records]);
    }
    setNotice({
      tone: result.records.length ? "success" : "error",
      text: importSummary(isHoliday ? "holiday" : "shift", result.records.length, result.skipped),
    });
  }

  if (view === "add") {
    return tab === "holiday" ? (
      <AddHolidayPage holidays={holidays} onBack={() => setView("list")} onSave={saveHoliday} />
    ) : (
      <AddShiftPage shifts={shifts} onBack={() => setView("list")} onSave={saveShift} />
    );
  }

  const copy = COPY[tab];

  return (
    <div className="config-page">
      <header className="config-page__header">
        <button
          type="button"
          className="config-back"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
      </header>

      <div className="config-toolbar">
        <div className="config-tabs" role="tablist" aria-label="Configuration">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`config-tab-${key}`}
              aria-selected={tab === key}
              aria-controls="config-panel"
              tabIndex={tab === key ? 0 : -1}
              className={tab === key ? "is-active" : undefined}
              onClick={() => changeTab(key)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  changeTab(key === "shift" ? "holiday" : "shift");
                  event.preventDefault();
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="config-actions">
          <button
            type="button"
            className="config-btn config-btn--primary config-btn--add"
            onClick={() => {
              setNotice(null);
              setView("add");
            }}
          >
            <PlusIcon aria-hidden="true" /> Add
          </button>
          <button type="button" className="config-btn config-btn--soft" onClick={() => fileInput.current?.click()}>
            <UploadTrayIcon aria-hidden="true" /> Upload
          </button>
          <button type="button" className="config-btn config-btn--soft" onClick={exportCsv}>
            <DownloadTrayIcon aria-hidden="true" /> Export
          </button>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            hidden
            aria-label={`Upload ${tab === "holiday" ? "holidays" : "shifts"} CSV`}
            onChange={importCsv}
          />
        </div>
      </div>

      {notice && (
        <p className={`config-notice config-notice--${notice.tone}`} role={notice.tone === "error" ? "alert" : "status"}>
          <span>{notice.text}</span>
          <button type="button" aria-label="Dismiss message" onClick={() => setNotice(null)}>
            ×
          </button>
        </p>
      )}

      <div id="config-panel" role="tabpanel" aria-labelledby={`config-tab-${tab}`}>
        {tab === "holiday" ? (
          <HolidayTable
            holidays={holidays}
            year={year}
            onYearChange={setYear}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        ) : (
          <ShiftTable shifts={shifts} />
        )}
      </div>
    </div>
  );
}
