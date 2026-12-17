import { useRef, useState } from "react";
import { CalendarIcon } from "@/assets/icons";
import { DatePickerCalendar } from "./DatePickerCalendar";
import "./DateFilterInput.css";

interface DateFilterInputProps {
  ariaLabel: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}

function formatSelectedDate(value: string): string {
  if (!value) return "dd-mm-yyyy";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return "dd-mm-yyyy";
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function DateFilterInput({
  ariaLabel,
  value,
  min,
  max,
  onChange,
}: DateFilterInputProps) {
  const iconRef = useRef<HTMLButtonElement>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <div className="date-filter-input">
      <div
        className={`date-filter-input__display${value ? "" : " is-empty"}`}
        aria-hidden="true"
      >
        {formatSelectedDate(value)}
      </div>
      <button
        type="button"
        className="date-filter-input__icon"
        aria-label={`Open ${ariaLabel.toLowerCase()} calendar`}
        aria-haspopup="dialog"
        aria-expanded={calendarOpen}
        ref={iconRef}
        onClick={() => setCalendarOpen((open) => !open)}
      >
        <CalendarIcon />
      </button>
      {calendarOpen && (
        <DatePickerCalendar
          anchorRef={iconRef}
          ariaLabel={ariaLabel}
          value={value}
          min={min}
          max={max}
          onSelect={onChange}
          onClose={() => setCalendarOpen(false)}
        />
      )}
      <input
        className="date-filter-input__native"
        type="date"
        aria-label={ariaLabel}
        aria-valuetext={value ? formatSelectedDate(value) : "No date selected"}
        tabIndex={-1}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
