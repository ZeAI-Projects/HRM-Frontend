import { useRef } from "react";
import { CalendarIcon } from "@/assets/icons";
import { openDatePicker } from "@/utils/datePicker";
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
  const inputRef = useRef<HTMLInputElement>(null);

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
        onClick={() => openDatePicker(inputRef.current)}
      >
        <CalendarIcon />
      </button>
      <input
        ref={inputRef}
        className="date-filter-input__native"
        type="date"
        aria-label={ariaLabel}
        aria-valuetext={value ? formatSelectedDate(value) : "No date selected"}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
