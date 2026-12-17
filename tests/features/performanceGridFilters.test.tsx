// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";

describe("performance grid filter popovers", () => {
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

  function renderGrid(view: "performance" | "appraisals") {
    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view={view} />
        </MemoryRouter>,
      );
    });
  }

  function click(button: HTMLButtonElement) {
    act(() => button.click());
  }

  function changeValue(
    field: HTMLInputElement | HTMLSelectElement,
    value: string,
  ) {
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(field),
        "value",
      )?.set;
      setter?.call(field, value);
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  function getFilterButton(label: string) {
    const button = container.querySelector<HTMLButtonElement>(
      `button[aria-label="${label}"]`,
    );
    if (!button) throw new Error(`Missing filter button: ${label}.`);
    return button;
  }

  function getPopover(label: string) {
    const popover = document.body.querySelector<HTMLElement>(
      `[aria-label="${label}"]`,
    );
    if (!popover) throw new Error(`Missing filter popover: ${label}.`);
    return popover;
  }

  it("opens the feedback popover and closes it from its close button or outside", () => {
    renderGrid("performance");
    click(getFilterButton("Open feedback filter"));

    const popover = getPopover("Feedback filters");
    expect(popover.querySelector("h3")?.textContent).toBe("Filter");
    click(
      popover.querySelector<HTMLButtonElement>(
        'button[aria-label="Close filter"]',
      )!,
    );
    expect(
      document.body.querySelector('[aria-label="Feedback filters"]'),
    ).toBeNull();

    click(getFilterButton("Open feedback filter"));
    act(() => {
      document.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    });
    expect(
      document.body.querySelector('[aria-label="Feedback filters"]'),
    ).toBeNull();
  });

  it("opens the custom date calendar from its calendar button", () => {
    renderGrid("performance");
    click(getFilterButton("Open feedback filter"));

    const popover = getPopover("Feedback filters");
    const calendarButton = popover.querySelector<HTMLButtonElement>(
      ".date-filter-input__icon",
    );
    if (!calendarButton) {
      throw new Error("Missing date filter calendar button.");
    }

    click(calendarButton);

    const calendar = document.querySelector(".date-picker-calendar");
    expect(calendar).not.toBeNull();
    const dateButton = calendar?.querySelector<HTMLButtonElement>(
      ".date-picker-calendar__day:not(:disabled)",
    );
    expect(dateButton).not.toBeNull();

    act(() => {
      dateButton?.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      dateButton?.click();
    });

    expect(document.querySelector(".date-picker-calendar")).toBeNull();
    expect(getPopover("Feedback filters")).not.toBeNull();
    expect(
      getPopover("Feedback filters").querySelector(
        ".date-filter-input__display",
      )?.textContent,
    ).not.toBe("dd-mm-yyyy");
  });

  it("applies feedback filters only after Apply and preserves them when reopened", () => {
    renderGrid("performance");
    const originalRows = container.querySelectorAll("tbody tr").length;
    click(getFilterButton("Open feedback filter"));

    const popover = getPopover("Feedback filters");
    expect(popover.querySelectorAll("label")).toHaveLength(4);
    expect(popover.querySelectorAll('input[type="date"]')).toHaveLength(2);
    expect(popover.querySelectorAll("select")).toHaveLength(2);
    const dateInputs =
      popover.querySelectorAll<HTMLInputElement>('input[type="date"]');
    changeValue(dateInputs[0], "2026-10-01");
    changeValue(dateInputs[1], "2026-12-31");
    changeValue(
      popover.querySelectorAll<HTMLSelectElement>("select")[1],
      "Pending",
    );
    expect(
      popover.querySelector(".date-filter-input__display")?.textContent,
    ).toBe("01 Oct 2026");
    expect(
      popover.querySelector(".date-filter-input__icon svg"),
    ).not.toBeNull();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(originalRows);

    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-primary",
      )!,
    );
    const visibleMonths = Array.from(
      container.querySelectorAll("tbody tr"),
    ).map((row) => row.querySelector("td")?.textContent);
    expect(visibleMonths).toEqual(["December 2026"]);

    click(getFilterButton("Open feedback filter"));
    const reopenedPopover = getPopover("Feedback filters");
    expect(
      reopenedPopover.querySelectorAll<HTMLInputElement>(
        'input[type="date"]',
      )[0].value,
    ).toBe("2026-10-01");
    expect(
      reopenedPopover.querySelectorAll<HTMLInputElement>(
        'input[type="date"]',
      )[1].value,
    ).toBe("2026-12-31");
    expect(
      reopenedPopover.querySelectorAll<HTMLSelectElement>("select")[1],
    ).toHaveProperty("value", "Pending");
  });

  it("uses the feedback end date as an inclusive month cutoff", () => {
    renderGrid("performance");
    click(getFilterButton("Open feedback filter"));

    const popover = getPopover("Feedback filters");
    changeValue(
      popover.querySelectorAll<HTMLInputElement>('input[type="date"]')[1],
      "2026-10-31",
    );
    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-primary",
      )!,
    );

    const visibleMonths = Array.from(
      container.querySelectorAll("tbody tr"),
    ).map((row) => row.querySelector("td")?.textContent);
    expect(visibleMonths).toContain("October 2026");
    expect(visibleMonths).not.toContain("November 2026");
    expect(visibleMonths).toHaveLength(9);
  });

  it("applies appraisals date filters and Clear resets draft fields without applying", () => {
    renderGrid("appraisals");
    click(getFilterButton("Open appraisals filter"));
    let popover = getPopover("Appraisals filters");
    expect(popover.querySelectorAll("label")).toHaveLength(4);
    expect(popover.querySelectorAll('input[type="date"]')).toHaveLength(2);
    expect(popover.querySelectorAll("select")).toHaveLength(2);

    changeValue(
      popover.querySelector<HTMLInputElement>('input[type="date"]')!,
      "2026-07-01",
    );
    changeValue(
      popover.querySelectorAll<HTMLInputElement>('input[type="date"]')[1],
      "2026-07-31",
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(10);

    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-primary",
      )!,
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "27 Jul 2026",
    );

    click(getFilterButton("Open appraisals filter"));
    popover = getPopover("Appraisals filters");
    expect(
      popover.querySelectorAll<HTMLInputElement>('input[type="date"]')[0].value,
    ).toBe("2026-07-01");
    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-secondary",
      )!,
    );
    expect(
      popover.querySelectorAll<HTMLInputElement>('input[type="date"]')[0].value,
    ).toBe("");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-primary",
      )!,
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(10);

    click(getFilterButton("Open appraisals filter"));
    popover = getPopover("Appraisals filters");
    changeValue(
      popover.querySelector<HTMLSelectElement>("select")!,
      "Promotion",
    );
    click(
      popover.querySelector<HTMLButtonElement>(
        ".grid-filter-popover__actions .btn-primary",
      )!,
    );
    expect(
      Array.from(container.querySelectorAll("tbody tr")).every(
        (row) => row.querySelector("td")?.textContent === "Promotion",
      ),
    ).toBe(true);
  });
});
