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

    const mayBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="May 2026: 78%"]',
    );
    const juneBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Jun 2026: 83%"]',
    );
    expect(mayBar).not.toBeNull();
    expect(juneBar).not.toBeNull();

    act(() => {
      mayBar!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    const mayTooltip = container.querySelector('[role="tooltip"]');
    expect(mayTooltip?.textContent).toContain("May 2026");
    expect(mayTooltip?.textContent).toContain("4 / 5 · 20.0%");
    expect(mayTooltip?.textContent).toContain("3.5 / 5 · 17.5%");
    expect(mayTooltip?.textContent).not.toContain("Team Lead Review");
    expect(mayTooltip?.textContent).not.toContain("HR Review");

    act(() => {
      mayBar!.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: juneBar }),
      );
      juneBar!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true, relatedTarget: mayBar }),
      );
    });
    const juneTooltip = container.querySelector('[role="tooltip"]');
    expect(juneTooltip?.textContent).toContain("Jun 2026");
    expect(juneTooltip?.textContent).toContain("4.5 / 5 · 22.5%");
    expect(juneTooltip?.textContent).toContain("4 / 5 · 20.0%");
    expect(juneTooltip?.textContent).not.toContain("May 2026");
    expect(juneTooltip?.textContent).not.toContain("Team Lead Review");
    expect(juneTooltip?.textContent).not.toContain("HR Review");

    act(() => {
      juneBar!.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }),
      );
    });
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("shows details on keyboard focus and retains detailed review data only for October", () => {
    const mayBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="May 2026: 78%"]',
    );
    act(() => mayBar?.focus());
    expect(container.querySelector('[role="tooltip"]')?.textContent).toContain(
      "May 2026",
    );
    act(() => mayBar?.blur());
    expect(container.querySelector('[role="tooltip"]')).toBeNull();

    const octoberBar = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Oct 2026: 88%"]',
    );
    act(() => {
      octoberBar?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    const octoberTooltip = container.querySelector('[role="tooltip"]');
    expect(octoberTooltip?.textContent).toContain("17.5 / 20");
    expect(octoberTooltip?.textContent).toContain("Team Lead Review");
    expect(octoberTooltip?.textContent).toContain("HR Review");
  });

  it("uses each monthly chart value without inventing unavailable review scores", () => {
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
      const expectedPaceScore =
        month.label === "Oct" && month.year === 2026
          ? "17.5 / 20"
          : `${((month.pacePercentage / 100) * 20).toFixed(1)} / 20`;
      const expectedBreakdown =
        month.label === "Oct" && month.year === 2026
          ? dashboard.breakdown
          : [
              {
                score: `${month.attendance} / 5`,
                percentage: `${((month.attendance / 5) * 25).toFixed(1)}%`,
              },
              {
                score: `${month.delivery} / 5`,
                percentage: `${((month.delivery / 5) * 25).toFixed(1)}%`,
              },
              {
                score: `${month.quality} / 5`,
                percentage: `${((month.quality / 5) * 25).toFixed(1)}%`,
              },
            ];

      expect(tooltipText).toContain(`${month.label} ${month.year}`);
      expect(tooltipText).toContain(expectedPaceScore);
      for (const item of expectedBreakdown) {
        expect(tooltipText).toContain(`${item.score} · ${item.percentage}`);
      }

      if (month.label === "Oct" && month.year === 2026) {
        expect(tooltipText).toContain("Team Lead Review");
        expect(tooltipText).toContain("HR Review");
      } else {
        expect(tooltipText).not.toContain("Team Lead Review");
        expect(tooltipText).not.toContain("HR Review");
      }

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
    const mayAttendanceBar = attendanceChart.querySelector<SVGRectElement>(
      'g[aria-label="May 2026 attendance: 4 / 5"] rect',
    );
    expect(mayAttendanceBar).not.toBeNull();
    act(() => {
      mayAttendanceBar!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    expect(mayAttendanceBar?.classList.contains("is-active")).toBe(true);
    expect(
      attendanceChart.querySelectorAll(
        ".performance-dashboard__mini-bar.is-active",
      ),
    ).toHaveLength(1);
    expect(
      attendanceChart.querySelector(".performance-dashboard__mini-tooltip")
        ?.textContent,
    ).toContain("May 2026");

    const mayPunctualityPoint = attendanceChart.querySelector<SVGGElement>(
      'g[aria-label="May 2026 punctuality: 4.2 / 5"]',
    );
    expect(mayPunctualityPoint).not.toBeNull();
    act(() => {
      mayAttendanceBar!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: mayPunctualityPoint,
        }),
      );
      mayPunctualityPoint!.dispatchEvent(
        new MouseEvent("mouseover", {
          bubbles: true,
          relatedTarget: mayAttendanceBar,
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
    ).toContain("Punctuality: 4.2 / 5");
    act(() => {
      mayPunctualityPoint!.dispatchEvent(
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
    const mayDeliveryPoint = deliveryChart.querySelector<SVGGElement>(
      'g[aria-label="May 2026 delivery: 3.5 / 5"]',
    );
    expect(mayDeliveryPoint).not.toBeNull();
    act(() => {
      mayDeliveryPoint!.dispatchEvent(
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
    ).toContain("Production / Delivery: 3.5 / 5");
    const juneDeliveryPoint = deliveryChart.querySelector<SVGGElement>(
      'g[aria-label="Jun 2026 delivery: 4 / 5"]',
    );
    expect(juneDeliveryPoint).not.toBeNull();
    act(() => {
      mayDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: juneDeliveryPoint,
        }),
      );
      juneDeliveryPoint!.dispatchEvent(
        new MouseEvent("mouseover", {
          bubbles: true,
          relatedTarget: mayDeliveryPoint,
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
    ).toContain("Jun 2026");
    act(() => {
      juneDeliveryPoint!.dispatchEvent(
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
    const mayQualityPoint = qualityChart.querySelector<SVGGElement>(
      'g[aria-label="May 2026 quality: 4 / 5"]',
    );
    expect(mayQualityPoint).not.toBeNull();
    act(() => {
      mayQualityPoint!.dispatchEvent(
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
    ).toContain("May 2026");

    act(() => {
      mayQualityPoint!.dispatchEvent(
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
