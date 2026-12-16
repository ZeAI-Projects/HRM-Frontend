// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const performanceDashboardServiceMock = vi.hoisted(() => ({
  getDashboard: vi.fn(),
}));

vi.mock("@/features/performance/services/performanceDashboardService", () => ({
  performanceDashboardService: performanceDashboardServiceMock,
}));

import { MemoryRouter } from "react-router-dom";
import { getPerformanceDashboard } from "@/features/performance/data/performanceDashboard.data";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";

describe("performance trend tooltip", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean })
      .IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    performanceDashboardServiceMock.getDashboard.mockResolvedValue(
      getPerformanceDashboard("6"),
    );

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="dashboard" />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.clearAllMocks();
  });

  it("renders stroked SVGs in every dashboard icon container", () => {
    const icons = container.querySelectorAll<SVGSVGElement>(
      ".performance-dashboard__kpi-icon svg, .performance-dashboard__section-icon svg",
    );

    expect(icons).toHaveLength(8);
    for (const icon of icons) {
      expect(icon.querySelector('[stroke="currentColor"]')).not.toBeNull();
    }
    expect(
      container
        .querySelector<HTMLAnchorElement>(".performance-dashboard__heading .page-back-button")
        ?.getAttribute("href"),
    ).toBe("/dashboard");
  });

  it("shows only the hovered month's available breakdown and hides it on leave", () => {
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
    const trendColumns = container.querySelectorAll<HTMLButtonElement>(
      ".performance-dashboard__trend-column",
    );
    expect(trendColumns).toHaveLength(6);
    expect(
      Array.from(trendColumns).some((column) =>
        column.hasAttribute("aria-pressed"),
      ),
    ).toBe(false);

    const julyBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Jul 2026: 85%"]',
    );
    const novemberBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Nov 2026: 88%"]',
    );
    const decemberBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Dec 2026: 65%"]',
    );
    expect(julyBar).not.toBeNull();
    expect(novemberBar).not.toBeNull();
    expect(decemberBar).not.toBeNull();

    act(() => {
      novemberBar!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    const novTooltip = container.querySelector('[role="tooltip"]');
    expect(novTooltip?.textContent).toContain("Nov 2026");
    expect(novTooltip?.textContent).toContain("17.5 / 20");
    expect(novTooltip?.textContent).toContain("Attendance & Punctuality");
    expect(novTooltip?.textContent).toContain("4.5 / 5 · 22.5%");
    expect(novTooltip?.textContent).toContain("Production / Delivery");
    expect(novTooltip?.textContent).toContain("Quality");
    expect(novTooltip?.textContent).toContain("Team Lead Review");
    expect(novTooltip?.textContent).toContain("HR Review");

    act(() => {
      novemberBar!.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: decemberBar }),
      );
      decemberBar!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true, relatedTarget: novemberBar }),
      );
    });
    const decTooltip = container.querySelector('[role="tooltip"]');
    expect(decTooltip?.textContent).toContain("Dec 2026");
    expect(decTooltip?.textContent).toContain("13.0 / 20");
    expect(decTooltip?.textContent).not.toContain("Nov 2026");
    expect(decTooltip?.textContent).toContain("Team Lead Review");
    expect(decTooltip?.textContent).toContain("HR Review");

    act(() => {
      decemberBar!.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }),
      );
    });
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("shows details on keyboard focus and displays all five metrics for every month", () => {
    const julyBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Jul 2026: 85%"]',
    );
    act(() => julyBar?.focus());
    expect(container.querySelector('[role="tooltip"]')?.textContent).toContain(
      "Jul 2026",
    );
    act(() => julyBar?.blur());
    expect(container.querySelector('[role="tooltip"]')).toBeNull();

    const octoberBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Oct 2026: 80%"]',
    );
    act(() => {
      octoberBar?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    const octoberTooltip = container.querySelector('[role="tooltip"]');
    expect(octoberTooltip?.textContent).toContain("16.0 / 20");
    expect(octoberTooltip?.textContent).toContain("Team Lead Review");
    expect(octoberTooltip?.textContent).toContain("HR Review");
  });

  it("displays all five metric rows and accurate scores for every hovered month", () => {
    const dashboard = getPerformanceDashboard("6");
    let previousBar: HTMLButtonElement | null = null;

    for (const month of dashboard.months) {
      const bar = container.querySelector<HTMLButtonElement>(
        `button[aria-label="${month.label} ${month.year}: ${month.pacePercentage}%"]`,
      );
      expect(bar).not.toBeNull();

      act(() => {
        previousBar?.dispatchEvent(
          new MouseEvent("mouseout", { bubbles: true, relatedTarget: bar }),
        );
        bar?.dispatchEvent(
          new MouseEvent("mouseover", { bubbles: true, relatedTarget: previousBar }),
        );
      });

      const tooltip = container.querySelector('[role="tooltip"]');
      const tooltipText = tooltip?.textContent ?? "";
      const expectedPaceScore = `${(
        month.attendance +
        month.delivery +
        month.quality +
        month.teamLead +
        month.hr
      ).toFixed(1)} / 20`;

      expect(tooltipText).toContain(`${month.label} ${month.year}`);
      expect(tooltipText).toContain(expectedPaceScore);
      expect(tooltipText).toContain("Attendance & Punctuality");
      expect(tooltipText).toContain("Production / Delivery");
      expect(tooltipText).toContain("Quality");
      expect(tooltipText).toContain("Team Lead Review");
      expect(tooltipText).toContain("HR Review");

      previousBar = bar;
    }

    act(() => {
      previousBar?.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }),
      );
    });
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("highlights and shows a tooltip for only the hovered point in each breakdown chart", () => {
    const breakdowns = container.querySelectorAll<HTMLElement>(
      ".performance-dashboard__breakdown",
    );
    expect(breakdowns).toHaveLength(3);
    expect(
      container.querySelectorAll(
        ".performance-dashboard__mini-bar.is-active, .performance-dashboard__mini-point.is-active, .performance-dashboard__mini-stem.is-active",
      ),
    ).toHaveLength(0);
    expect(
      container.querySelector(".performance-dashboard__mini-tooltip"),
    ).toBeNull();

    const attendanceChart = breakdowns[0];
    const julAttendanceBar = attendanceChart.querySelector<SVGRectElement>(
      'g[aria-label="Jul 2026 attendance: 4 / 5"] rect',
    );
    expect(julAttendanceBar).not.toBeNull();
    act(() => {
      julAttendanceBar!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    expect(julAttendanceBar?.classList.contains("is-active")).toBe(true);
    expect(
      attendanceChart.querySelectorAll(
        ".performance-dashboard__mini-bar.is-active",
      ),
    ).toHaveLength(1);
    expect(
      attendanceChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("Jul 2026");

    const julPunctualityPoint = attendanceChart.querySelector<SVGGElement>(
      'g[aria-label="Jul 2026 punctuality: 4.3 / 5"]',
    );
    expect(julPunctualityPoint).not.toBeNull();
    act(() => {
      julAttendanceBar!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: julPunctualityPoint,
        }),
      );
      julPunctualityPoint!.dispatchEvent(
        new MouseEvent("mouseover", {
          bubbles: true,
          relatedTarget: julAttendanceBar,
        }),
      );
    });
    expect(
      attendanceChart.querySelectorAll(
        ".performance-dashboard__mini-bar.is-active",
      ),
    ).toHaveLength(0);
    expect(
      attendanceChart.querySelectorAll(
        ".performance-dashboard__mini-point.is-active",
      ),
    ).toHaveLength(1);
    expect(
      attendanceChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("Punctuality: 4.3 / 5");
    act(() => {
      julPunctualityPoint!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      );
    });
    expect(
      attendanceChart.querySelector(".performance-dashboard__mini-tooltip"),
    ).toBeNull();

    const deliveryChart = breakdowns[1];
    const julDeliveryPoint = deliveryChart.querySelector<SVGGElement>(
      'g[aria-label="Jul 2026 delivery: 4 / 5"]',
    );
    expect(julDeliveryPoint).not.toBeNull();
    act(() => {
      julDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    expect(
      deliveryChart.querySelectorAll(
        ".performance-dashboard__mini-point.is-active",
      ),
    ).toHaveLength(1);
    expect(
      deliveryChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("Production / Delivery: 4 / 5");
    const augDeliveryPoint = deliveryChart.querySelector<SVGGElement>(
      'g[aria-label="Aug 2026 delivery: 3.5 / 5"]',
    );
    expect(augDeliveryPoint).not.toBeNull();
    act(() => {
      julDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: augDeliveryPoint,
        }),
      );
      augDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseover", {
          bubbles: true,
          relatedTarget: julDeliveryPoint,
        }),
      );
    });
    expect(
      deliveryChart.querySelectorAll(
        ".performance-dashboard__mini-point.is-active",
      ),
    ).toHaveLength(1);
    expect(
      deliveryChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("Aug 2026");
    act(() => {
      augDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      );
    });
    expect(
      deliveryChart.querySelector(".performance-dashboard__mini-tooltip"),
    ).toBeNull();

    const qualityChart = breakdowns[2];
    const julQualityPoint = qualityChart.querySelector<SVGGElement>(
      'g[aria-label="Jul 2026 quality: 4 / 5"]',
    );
    expect(julQualityPoint).not.toBeNull();
    act(() => {
      julQualityPoint!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    expect(
      qualityChart.querySelectorAll(
        ".performance-dashboard__mini-point.is-active",
      ),
    ).toHaveLength(1);
    expect(
      qualityChart.querySelectorAll(
        ".performance-dashboard__mini-stem.is-active",
      ),
    ).toHaveLength(1);
    expect(
      qualityChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("Jul 2026");

    act(() => {
      julQualityPoint!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      );
    });
    expect(
      qualityChart.querySelectorAll(
        ".performance-dashboard__mini-point.is-active, .performance-dashboard__mini-stem.is-active",
      ),
    ).toHaveLength(0);
    expect(
      qualityChart.querySelector(".performance-dashboard__mini-tooltip"),
    ).toBeNull();
  });
});
