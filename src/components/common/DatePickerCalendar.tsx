import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import "./DatePickerCalendar.css";

interface DatePickerCalendarProps {
  anchorRef: RefObject<HTMLElement>;
  ariaLabel: string;
  value: string;
  min?: string;
  max?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

interface CalendarPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const CALENDAR_WIDTH = 288;

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthNumber(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

export function DatePickerCalendar({
  anchorRef,
  ariaLabel,
  value,
  min,
  max,
  onSelect,
  onClose,
}: DatePickerCalendarProps) {
  const calendarRef = useRef<HTMLDivElement>(null);
  const selectedDate = parseDate(value);
  const [displayMonth, setDisplayMonth] = useState(() => {
    const initialDate = selectedDate ?? new Date();
    return new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);
  });
  const [position, setPosition] = useState<CalendarPosition | null>(null);
  const minDate = min ? parseDate(min) : null;
  const maxDate = max ? parseDate(max) : null;
  const minMonth = minDate ? monthNumber(minDate) : null;
  const maxMonth = maxDate ? monthNumber(maxDate) : null;
  const currentMonth = monthNumber(displayMonth);
  const monthTitle = displayMonth.toLocaleDateString("en", {
    month: "long",
    year: "numeric",
  });
  const firstDay = new Date(
    displayMonth.getFullYear(),
    displayMonth.getMonth(),
    1,
  ).getDay();
  const todayValue = formatDate(new Date());
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      displayMonth.getFullYear(),
      displayMonth.getMonth(),
      index - firstDay + 1,
    );
    const dateValue = formatDate(date);
    return {
      date,
      dateValue,
      inMonth: date.getMonth() === displayMonth.getMonth(),
      disabled:
        (minDate !== null && dateValue < formatDate(minDate)) ||
        (maxDate !== null && dateValue > formatDate(maxDate)),
    };
  });

  useLayoutEffect(() => {
    const updatePosition = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const width = Math.min(CALENDAR_WIDTH, Math.max(0, window.innerWidth - 16));
      const left = Math.max(
        8,
        Math.min(rect.right - width, window.innerWidth - width - 8),
      );
      const top = rect.bottom + 6;

      setPosition({
        top,
        left,
        width,
        maxHeight: Math.max(120, window.innerHeight - top - 8),
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchorRef]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !calendarRef.current?.contains(target) &&
        !anchorRef.current?.contains(target)
      ) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        anchorRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [anchorRef, onClose]);

  if (!position) return null;

  const closeAfterSelection = (dateValue: string) => {
    onSelect(dateValue);
    onClose();
    anchorRef.current?.focus();
  };

  return createPortal(
    <div
      ref={calendarRef}
      className="date-picker-calendar"
      role="dialog"
      aria-label={`${ariaLabel} calendar`}
      style={{
        top: position.top,
        left: position.left,
        width: position.width,
        maxHeight: position.maxHeight,
      }}
    >
      <div className="date-picker-calendar__header">
        <button
          type="button"
          className="date-picker-calendar__navigation"
          aria-label="Previous month"
          disabled={minMonth !== null && currentMonth <= minMonth}
          onClick={() =>
            setDisplayMonth(
              (current) =>
                new Date(current.getFullYear(), current.getMonth() - 1, 1),
            )
          }
        >
          ‹
        </button>
        <strong aria-live="polite">{monthTitle}</strong>
        <button
          type="button"
          className="date-picker-calendar__navigation"
          aria-label="Next month"
          disabled={maxMonth !== null && currentMonth >= maxMonth}
          onClick={() =>
            setDisplayMonth(
              (current) =>
                new Date(current.getFullYear(), current.getMonth() + 1, 1),
            )
          }
        >
          ›
        </button>
      </div>
      <div className="date-picker-calendar__weekdays" aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <div
        className="date-picker-calendar__days"
        role="group"
        aria-label={monthTitle}
      >
        {calendarDays.map(({ date, dateValue, inMonth, disabled }) => (
          <button
            key={dateValue}
            type="button"
            className={[
              "date-picker-calendar__day",
              inMonth ? "" : "is-outside-month",
              dateValue === value ? "is-selected" : "",
              dateValue === todayValue ? "is-today" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-label={date.toLocaleDateString("en", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
            aria-pressed={dateValue === value}
            aria-current={dateValue === todayValue ? "date" : undefined}
            disabled={disabled}
            onClick={() => closeAfterSelection(dateValue)}
          >
            {date.getDate()}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
