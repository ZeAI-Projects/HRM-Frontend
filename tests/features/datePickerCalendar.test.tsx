// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DatePickerCalendar } from "@/components/common/DatePickerCalendar";

function CalendarHarness() {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("2026-08-10");

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        Calendar
      </button>
      <output>{value}</output>
      {open && (
        <DatePickerCalendar
          anchorRef={anchorRef}
          ariaLabel="Test date"
          value={value}
          min="2026-08-12"
          onSelect={setValue}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

describe("DatePickerCalendar", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("positions below its icon and applies the selected date", () => {
    act(() => root.render(<CalendarHarness />));

    const anchor = container.querySelector("button");
    if (!anchor) throw new Error("Missing calendar anchor.");
    Object.defineProperty(anchor, "getBoundingClientRect", {
      configurable: true,
      value: () =>
        ({
          x: 400,
          y: 100,
          left: 400,
          top: 100,
          right: 428,
          bottom: 128,
          width: 28,
          height: 28,
          toJSON: () => ({}),
        }) as DOMRect,
    });

    act(() => anchor.click());

    const calendar = document.querySelector(".date-picker-calendar");
    expect(calendar).not.toBeNull();
    expect((calendar as HTMLElement).style.top).toBe("134px");
    expect((calendar as HTMLElement).style.left).toBe("140px");

    const dateButton = Array.from(
      calendar!.querySelectorAll<HTMLButtonElement>(
        ".date-picker-calendar__day",
      ),
    ).find((button) =>
      button.getAttribute("aria-label")?.includes("August 10, 2026"),
    );
    expect(dateButton).not.toBeUndefined();
    expect(dateButton?.disabled).toBe(true);

    const allowedDateButton = Array.from(
      calendar!.querySelectorAll<HTMLButtonElement>(
        ".date-picker-calendar__day",
      ),
    ).find((button) =>
      button.getAttribute("aria-label")?.includes("August 12, 2026"),
    );
    expect(allowedDateButton).not.toBeUndefined();
    act(() => allowedDateButton?.click());

    expect(container.querySelector("output")?.textContent).toBe("2026-08-12");
    expect(document.querySelector(".date-picker-calendar")).toBeNull();
  });
});
