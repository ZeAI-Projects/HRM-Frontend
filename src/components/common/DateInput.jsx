import { useRef, useState } from "react";
import { CalendarIcon } from "@/assets/icons";
import { DatePickerCalendar } from "./DatePickerCalendar";

export default function DateInput({
  className = "",
  onDateSelect,
  ...props
}) {
  const inputRef = useRef(null);
  const iconRef = useRef(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const ariaLabel =
    props["aria-label"] || props.name || props.id || "date";

  return (
    <span className="date-input">
      <input {...props} ref={inputRef} className={className} />
      <button
        ref={iconRef}
        type="button"
        className="date-input__trigger"
        aria-label={`Open ${ariaLabel} calendar`}
        aria-haspopup="dialog"
        aria-expanded={calendarOpen}
        disabled={props.disabled || props.readOnly}
        onClick={() => setCalendarOpen((open) => !open)}
      >
        <CalendarIcon />
      </button>
      {calendarOpen && (
        <DatePickerCalendar
          anchorRef={iconRef}
          ariaLabel={ariaLabel}
          value={props.value ?? ""}
          min={props.min}
          max={props.max}
          onSelect={onDateSelect}
          onClose={() => setCalendarOpen(false)}
        />
      )}
    </span>
  );
}
