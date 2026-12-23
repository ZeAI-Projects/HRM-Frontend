import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, CheckIcon, CloseIcon } from "@/assets/icons";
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
  { key: "holiday", label: "Holiday Configuration" },
  { key: "shift", label: "Shift Configuration" },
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
export default function ConfigurationPage({
  initialTab = "shift",
  onBack,
  onTabChange,
  readOnly = false,
}) {
  const [tab, setTab] = useState(initialTab);
  const [view, setView] = useState("list"); // "list" | "add" | "edit"
  const [editingRecord, setEditingRecord] = useState(null);
  const [shifts, setShifts] = useState(MOCK_SHIFTS);
  const [holidays, setHolidays] = useState(MOCK_HOLIDAYS);
  const [year, setYear] = useState(DEFAULT_HOLIDAY_YEAR);
  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState(null); // { tone: "success" | "error", text }
  const fileInput = useRef(null);

  // Auto-dismiss configuration toast after 3 seconds.
  useEffect(() => {
    if (!notice) return undefined;
    const timerId = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timerId);
  }, [notice]);

  // The tab follows the route (flyout menu links switch between shift and holiday).
  useEffect(() => {
    setTab(initialTab);
    setView("list");
    setEditingRecord(null);
    setNotice(null);
  }, [initialTab]);

  function changeTab(next) {
    setTab(next);
    setEditingRecord(null);
    setNotice(null);
    onTabChange?.(next);
  }

  function saveHoliday(holiday) {
    const isExisting = holidays.some((item) => item.id === holiday.id);
    setHolidays((current) =>
      isExisting
        ? current.map((item) => (item.id === holiday.id ? holiday : item))
        : [...current, holiday],
    );
    setYear(Number(holiday.date.slice(0, 4)));
    setSearchTerm("");
    setNotice({
      tone: "success",
      text: `Holiday "${holiday.name}" was ${isExisting ? "updated" : "added"}.`,
    });
    setEditingRecord(null);
    setView("list");
  }

  function saveShift(shift) {
    const isExisting = shifts.some((item) => item.id === shift.id);
    setShifts((current) =>
      isExisting
        ? current.map((item) => (item.id === shift.id ? shift : item))
        : [...current, shift],
    );
    setNotice({
      tone: "success",
      text: `Shift "${shift.name}" was ${isExisting ? "updated" : "added"}.`,
    });
    setEditingRecord(null);
    setView("list");
  }

  function toggleShiftStatus(shiftId) {
    const target = shifts.find((shift) => shift.id === shiftId);
    if (!target) return;
    const nextStatus = target.status === "Active" ? "Inactive" : "Active";
    setShifts((current) =>
      current.map((shift) =>
        shift.id === shiftId ? { ...shift, status: nextStatus } : shift,
      ),
    );
    setNotice({
      tone: "success",
      text: `Shift "${target.name}" status changed to ${nextStatus}.`,
    });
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

  if (!readOnly && (view === "add" || view === "edit")) {
    const initialRecord = view === "edit" ? editingRecord : null;
    return tab === "holiday" ? (
      <AddHolidayPage
        key={initialRecord?.id ?? "add-holiday"}
        holidays={holidays}
        initialHoliday={initialRecord}
        onBack={() => {
          setEditingRecord(null);
          setView("list");
        }}
        onSave={saveHoliday}
      />
    ) : (
      <AddShiftPage
        key={initialRecord?.id ?? "add-shift"}
        shifts={shifts}
        initialShift={initialRecord}
        onBack={() => {
          setEditingRecord(null);
          setView("list");
        }}
        onSave={saveShift}
      />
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

        {!readOnly && (
          <div className="config-actions">
            <button
              type="button"
              className="config-btn config-btn--primary config-btn--add"
              onClick={() => {
                setNotice(null);
                setEditingRecord(null);
                setView("add");
              }}
            >
              <PlusIcon aria-hidden="true" /> Add
            </button>
            {tab === "holiday" && (
              <>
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
                  aria-label="Upload holidays CSV"
                  onChange={importCsv}
                />
              </>
            )}
          </div>
        )}
      </div>

      {notice && (
        <div
          className={`config-toast config-toast--${notice.tone}`}
          role={notice.tone === "error" ? "alert" : "status"}
          aria-live={notice.tone === "error" ? "assertive" : "polite"}
        >
          <span className="config-toast__icon" aria-hidden="true">
            {notice.tone === "error" ? (
              <CloseIcon width={12} height={12} />
            ) : (
              <CheckIcon width={12} height={12} />
            )}
          </span>
          <span className="config-toast__content">
            <span className="config-toast__title">
              {notice.tone === "error" ? "Error" : "Success"}
            </span>
            <span className="config-toast__message">{notice.text}</span>
          </span>
          <button
            type="button"
            className="config-toast__dismiss"
            aria-label="Dismiss message"
            onClick={() => setNotice(null)}
          >
            <CloseIcon width={12} height={12} />
          </button>
        </div>
      )}

      <div id="config-panel" role="tabpanel" aria-labelledby={`config-tab-${tab}`}>
        {tab === "holiday" ? (
          <HolidayTable
            holidays={holidays}
            year={year}
            onYearChange={setYear}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onSelectHoliday={
              readOnly
                ? undefined
                : (holiday) => {
                    setNotice(null);
                    setEditingRecord(holiday);
                    setView("edit");
                  }
            }
          />
        ) : (
          <ShiftTable
            shifts={shifts}
            onToggleStatus={readOnly ? undefined : toggleShiftStatus}
            onSelectShift={
              readOnly
                ? undefined
                : (shift) => {
                    setNotice(null);
                    setEditingRecord(shift);
                    setView("edit");
                  }
            }
          />
        )}
      </div>
    </div>
  );
}
