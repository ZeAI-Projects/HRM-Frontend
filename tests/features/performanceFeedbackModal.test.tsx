// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";

describe("performance feedback details modal", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="performance" />
        </MemoryRouter>,
      );
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function openDetails(month: string) {
    const row = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr"),
    ).find((item) => item.cells[0]?.textContent?.trim() === month);
    if (!row) throw new Error(`Missing performance row for ${month}.`);
    const button = row.querySelector<HTMLButtonElement>("button");
    if (!button) throw new Error(`Missing View Details button for ${month}.`);
    act(() => button.click());

    const modal = container.querySelector<HTMLElement>('[role="dialog"]');
    if (!modal) throw new Error(`Feedback details did not open for ${month}.`);
    return modal;
  }

  function closeDetails(modal: HTMLElement) {
    const closeButton = modal.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    );
    if (!closeButton) throw new Error("Missing feedback details close button.");
    act(() => closeButton.click());
  }

  it("uses the selected month's completed TL and pending HR data", () => {
    const row = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr"),
    ).find((item) => item.cells[0]?.textContent?.trim() === "November 2026");
    expect(row?.cells[4]?.textContent).toContain("Completed");
    expect(row?.cells[5]?.textContent).toContain("Pending");

    const modal = openDetails("November 2026");
    expect(modal.textContent).toContain("November 2026");
    expect(modal.textContent).toContain("Maya Chen");
    expect(modal.textContent).toContain("Pending HR Review");
    expect(modal.textContent).not.toContain("Gray Williams");
    expect(
      modal
        .querySelector(
          ".performance-feedback-modal__current-status .feedback-status",
        )
        ?.classList.contains("feedback-status--pending"),
    ).toBe(true);
    expect(modal.querySelector(".feedback-flow__icon.feedback-status--completed"))
      .not.toBeNull();
    expect(modal.querySelector(".feedback-flow__icon.feedback-status--pending"))
      .not.toBeNull();
    expect(
      modal.querySelector(".feedback-flow__label.feedback-status--pending")
        ?.textContent,
    ).toBe("Pending Review");
    expect(modal.querySelector(".feedback-flow-card")).not.toBeNull();
    expect(modal.querySelector(".feedback-flow__message")).not.toBeNull();
    expect(
      Array.from(modal.querySelectorAll(".feedback-flow__line-segment")).map(
        (segment) =>
          segment.classList.contains("feedback-status--completed")
            ? "completed"
            : "pending",
      ),
    ).toEqual(["completed", "pending"]);
  });

  it("shows all completed feedback and replaces it when a different month is opened", () => {
    const october = openDetails("October 2026");
    expect(october.textContent).toContain("Gray Williams");
    expect(october.textContent).toContain("2/3");
    expect(october.textContent).toContain("PACE-20 Total (out of 20)16");
    expect(
      october.querySelector(
        ".feedback-flow__icon.feedback-status--completed",
      ),
    ).not.toBeNull();
    expect(
      october.querySelectorAll(
        ".feedback-flow__icon.feedback-status--completed",
      ),
    ).toHaveLength(2);
    expect(
      october.querySelectorAll(
        ".feedback-flow__line-segment.feedback-status--completed",
      ),
    ).toHaveLength(2);

    closeDetails(october);
    const november = openDetails("November 2026");
    expect(november.textContent).toContain("November 2026");
    expect(november.textContent).not.toContain("Gray Williams");
    expect(november.textContent).not.toContain("2/3");
    expect(november.textContent).toContain("Pending HR Review");
  });

  it("does not invent feedback for pending and not-sent stages", () => {
    const modal = openDetails("September 2026");
    expect(modal.textContent).toContain("Pending Team Lead Review");
    expect(modal.textContent).toContain("Not sent");
    expect(modal.textContent).not.toContain("FEEDBACK BY");
    expect(modal.textContent).not.toContain("REVIEW SCORE");
    expect(modal.querySelector(".feedback-flow__icon.feedback-status--pending"))
      .not.toBeNull();
    expect(modal.querySelector(".feedback-flow__icon.feedback-status--not-sent"))
      .not.toBeNull();
    expect(
      Array.from(modal.querySelectorAll(".feedback-flow__line-segment")).map(
        (segment) =>
          segment.classList.contains("feedback-status--pending")
            ? "pending"
            : "not-sent",
      ),
    ).toEqual(["pending", "not-sent"]);
    expect(
      modal.querySelectorAll(
        ".feedback-flow__icon.feedback-status--completed",
      ),
    ).toHaveLength(0);
  });

  it("shows a completed TL with an unsent HR review as incomplete", () => {
    const secondPageButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".performance-pagination__controls button",
      ),
    ).find((button) => button.textContent?.trim() === "2");
    expect(secondPageButton).not.toBeUndefined();
    act(() => secondPageButton?.click());

    const modal = openDetails("Review 20 2026");
    expect(modal.textContent).toContain("Completed");
    expect(modal.textContent).toContain("Not sent");
    expect(modal.textContent).not.toContain("PACE-20 Total (out of 20)18");
    expect(
      modal
        .querySelector(
          ".performance-feedback-modal__current-status .feedback-status",
        )
        ?.classList.contains("feedback-status--not-sent"),
    ).toBe(true);
    expect(modal.querySelector(".feedback-flow__icon.feedback-status--not-sent"))
      .not.toBeNull();
  });
});
