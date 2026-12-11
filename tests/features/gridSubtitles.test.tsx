// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestServiceMock = vi.hoisted(() => ({
  getRequests: vi.fn(),
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import type { RequestKind } from "@/features/requests/types/request.types";

const REQUEST_GRID_SUBTITLES: Array<{
  kind: RequestKind;
  heading: string;
  subtitle: string;
}> = [
  {
    kind: "leave",
    heading: "My Leave Requests",
    subtitle:
      "10 requests per page · Track my leave requests and approval status",
  },
  {
    kind: "permission",
    heading: "My Permission Requests",
    subtitle:
      "10 requests per page · Track my permission requests and approval status",
  },
  {
    kind: "wfh",
    heading: "WFH Requests",
    subtitle:
      "10 requests per page · Track my WFH requests and approval status",
  },
];

describe("grid subtitles", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    requestServiceMock.getRequests.mockResolvedValue([]);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.clearAllMocks();
  });

  it.each(REQUEST_GRID_SUBTITLES)(
    "renders the SVG subtitle for $heading",
    async ({ kind, heading, subtitle }) => {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <RequestsPage kind={kind} />
          </MemoryRouter>,
        );
        await Promise.resolve();
      });

      const panelHeading = Array.from(
        container.querySelectorAll<HTMLElement>(".requests-panel__heading"),
      ).find((element) => element.querySelector("h2")?.textContent === heading);
      expect(panelHeading?.querySelector("p")?.textContent).toBe(subtitle);
    },
  );

  it.each([
    { kind: "leave" as const, startLabel: "Leave from date" },
    { kind: "permission" as const, startLabel: "From date" },
  ])(
    "uses the shared purple calendar fields for $kind filters",
    async ({ kind, startLabel }) => {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <RequestsPage kind={kind} />
          </MemoryRouter>,
        );
        await Promise.resolve();
      });

      act(() => {
        container
          .querySelector<HTMLButtonElement>(
            'button[aria-label="Filter requests"]',
          )
          ?.click();
      });

      const filter = container.querySelector(".request-filter-drawer");
      expect(filter?.querySelectorAll('input[type="date"]')).toHaveLength(2);
      expect(filter?.querySelectorAll(".date-filter-input__icon svg")).toHaveLength(
        2,
      );
      expect(
        filter?.querySelector<HTMLInputElement>(
          `input[aria-label="${startLabel}"]`,
        ),
      ).not.toBeNull();
    },
  );

  it("preserves the performance and appraisal grid reference subtitles", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="performance" />
        </MemoryRouter>,
      );
    });
    expect(
      container.querySelector(".performance-grid-card__head p")?.textContent,
    ).toBe("10 reviews per page · My Historical Monthly Feedback Reviews");

    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="appraisals" />
        </MemoryRouter>,
      );
    });
    expect(
      container.querySelector(".performance-grid-card__head p")?.textContent,
    ).toBe("10 records per page · Historical appraisal records");
  });
});
