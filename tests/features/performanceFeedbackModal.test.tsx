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

  it("keeps December pending for both TL and HR and completes all months up to November", () => {
    const decRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr"),
    ).find((item) => item.cells[0]?.textContent?.trim() === "December 2026");
    expect(decRow?.cells[4]?.textContent).toContain("Pending");
    expect(decRow?.cells[5]?.textContent).toContain("Pending");

    const novRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr"),
    ).find((item) => item.cells[0]?.textContent?.trim() === "November 2026");
    expect(novRow?.cells[4]?.textContent).toContain("Completed");
    expect(novRow?.cells[5]?.textContent).toContain("Completed");

    const decModal = openDetails("December 2026");
    expect(decModal.textContent).toContain("December 2026");
    expect(decModal.textContent).toContain("Pending Team Lead Review");
    expect(decModal.textContent).not.toContain("FEEDBACK BY");
    expect(
      decModal.querySelectorAll(
        ".performance-feedback-modal__current-status .feedback-status, .performance-summary-grid .feedback-status, .feedback-detail-card .feedback-status",
      ),
    ).toHaveLength(0);
    expect(
      decModal.querySelector(
        ".performance-feedback-modal__current-status strong",
      )?.textContent,
    ).toBe("Pending");
    expect(
      decModal.querySelectorAll(".feedback-flow__icon.feedback-status--pending"),
    ).toHaveLength(2);
    expect(
      decModal.querySelectorAll(
        ".feedback-flow__icon.feedback-status--pending > span",
      ),
    ).toHaveLength(2);
    expect(decModal.querySelector(".feedback-flow-card")).not.toBeNull();
    expect(decModal.querySelector(".feedback-flow__message")).not.toBeNull();

    closeDetails(decModal);
    const novModal = openDetails("November 2026");
    expect(novModal.textContent).toContain("Maya Chen");
    expect(novModal.textContent).toContain("Gray Williams");
    expect(novModal.textContent).toContain("PACE-20 Total (out of 20)17.5");
    expect(novModal.textContent).toContain("PACE-20 Percentage87.5 %");
    expect(
      novModal.querySelectorAll(
        ".performance-feedback-modal__current-status .feedback-status, .performance-summary-grid .feedback-status, .feedback-detail-card .feedback-status",
      ),
    ).toHaveLength(0);
    expect(
      novModal.querySelectorAll(
        ".feedback-flow__icon.feedback-status--completed svg",
      ),
    ).toHaveLength(2);
  });

  it("shows all completed feedback and replaces it when a different month is opened", () => {
    const october = openDetails("October 2026");
    expect(october.textContent).toContain("Gray Williams");
    expect(october.textContent).toContain("2/3");
    expect(october.textContent).toContain("PACE-20 Total (out of 20)16");
    expect(
      october.querySelectorAll(
        ".performance-feedback-modal__current-status .feedback-status, .performance-summary-grid .feedback-status, .feedback-detail-card .feedback-status",
      ),
    ).toHaveLength(0);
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
    const september = openDetails("September 2026");
    expect(september.textContent).toContain("September 2026");
    expect(september.textContent).toContain("Maya Chen");
    expect(september.textContent).toContain("Gray Williams");
    expect(september.textContent).toContain("2.5/3");
    expect(september.textContent).not.toContain("October deliverables");
    expect(september.textContent).toContain("PACE-20 Percentage80 %");
  });

  it("uses SVG 37/38 unified feedback detail cards and completes paginated historical reviews", () => {
    const modal = openDetails("October 2026");
    expect(modal.querySelectorAll(".feedback-detail-card")).toHaveLength(2);
    expect(
      modal.querySelectorAll(
        ".performance-feedback-modal__current-status .feedback-status, .performance-summary-grid .feedback-status, .feedback-detail-card .feedback-status",
      ),
    ).toHaveLength(0);
    expect(modal.textContent).toContain("FEEDBACK BY");
    expect(modal.textContent).toContain("TEAM LEAD REVIEW SCORE");
    expect(modal.textContent).toContain("HR REVIEW STATUS");
    closeDetails(modal);

    const secondPageButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".pagination-controls button",
      ),
    ).find((button) => button.textContent?.trim() === "2");
    expect(secondPageButton).not.toBeUndefined();
    act(() => secondPageButton?.click());

    const reviewModal = openDetails("Review 11 2026");
    expect(reviewModal.textContent).toContain("Completed");
    expect(
      reviewModal.querySelectorAll(
        ".performance-feedback-modal__current-status .feedback-status, .performance-summary-grid .feedback-status, .feedback-detail-card .feedback-status",
      ),
    ).toHaveLength(0);
    expect(
      reviewModal.querySelectorAll(
        ".feedback-flow__icon.feedback-status--completed",
      ),
    ).toHaveLength(2);
  });
});
