// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { store } from "@/app/store";
import { MOCK_ANNOUNCEMENTS } from "@/features/announcements/services/mockAnnouncementsData.js";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { TeamLeadDashboardPage } from "@/features/teamLead/pages/TeamLeadDashboardPage";
import { teamLeadService } from "@/features/teamLead/services/teamLeadService";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("Employee Dashboard UI corrections", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  async function flush() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it("renders Employee Dashboard range corrections, Present/Leaves summary, today-only birthdays, matching announcements, and schedule-based clock-out", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T10:15:00Z"));

    vi.spyOn(dashboardService, "getDashboard").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getSnapshot.mockResponse(),
    );
    vi.spyOn(dashboardService, "clockIn").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.clockIn.mockResponse(),
    );
    vi.spyOn(dashboardService, "clockOut").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.clockOut.mockResponse(),
    );

    act(() => {
      root.render(
        <Provider store={store}>
          <MemoryRouter>
            <DashboardPage />
          </MemoryRouter>
        </Provider>,
      );
    });
    await flush();

    // 1. All 4 KPI cards share .kpi-card class inside Employee .dashboard-page (non-TL)
    expect(container.querySelectorAll(".kpi-grid-4 .kpi-card")).toHaveLength(4);
    expect(container.querySelector(".dashboard-page")?.classList.contains("tl-dashboard-page")).toBe(false);

    // 2A. Last 5 days displays Mon-Fri only (no Sat/Sun)
    const getXAxisLabels = () =>
      Array.from(
        container.querySelectorAll(".bar-chart__x-axis span"),
      ).map((el) => el.textContent?.trim());

    expect(getXAxisLabels()).toEqual([
      "Mon, 02",
      "Tue, 03",
      "Wed, 04",
      "Thu, 05",
      "Fri, 06",
    ]);

    // 2B. Last 3 months displays December, November, October in order
    const hoursTablist = container.querySelector(
      '[aria-label="Attendance hours range"]',
    );
    const hours3mTab = Array.from(
      hoursTablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    ).find((btn) => btn.textContent?.trim() === "Last 3 months");
    act(() => hours3mTab?.click());
    expect(getXAxisLabels()).toEqual(["December", "November", "October"]);

    // 2C. Last 12 months displays Jan-Dec chronologically
    const hours12mTab = Array.from(
      hoursTablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    ).find((btn) => btn.textContent?.trim() === "Last 12 months");
    act(() => hours12mTab?.click());
    expect(getXAxisLabels()).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ]);
    expect(container.textContent).toContain("Jan–Dec 2026");
    expect(container.querySelector(".bar-chart")?.classList.contains("bar-chart--12")).toBe(true);
    expect(
      container.querySelector<HTMLElement>(".bar-chart__cols")?.style.gridTemplateColumns,
    ).toBe("repeat(12, minmax(0, 1fr))");

    // 3. Attendance Summary shows only Present and Leaves (no Absent) and formats "2 days (1 day)"
    const getSummaryRows = () =>
      Array.from(container.querySelectorAll(".donut-stat-row")).map((row) => ({
        label: (
          row.querySelector(".donut-stat-label > span") ??
          row.querySelector(".donut-stat-label")
        )?.textContent?.trim(),
        value: row.querySelector("strong")?.textContent?.trim(),
      }));

    expect(getSummaryRows()).toEqual([
      { label: "Present", value: "4 days" },
      { label: "Leaves", value: "2(1)" },
    ]);

    const summaryTablist = container.querySelector(
      '[aria-label="Attendance summary range"]',
    );
    const summary3mTab = Array.from(
      summaryTablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    ).find((btn) => btn.textContent?.trim() === "Last 3 months");
    act(() => summary3mTab?.click());
    expect(getSummaryRows()).toEqual([
      { label: "Present", value: "58 days" },
      { label: "Leaves", value: "2(1)" },
    ]);

    const infoBtn = container.querySelector<HTMLButtonElement>(".summary-info-btn");
    expect(infoBtn).not.toBeNull();
    act(() => {
      infoBtn?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    });
    expect(container.querySelector(".summary-info-tooltip")?.textContent).toBe(
      "Number inside brackets shows LOP days",
    );

    // 4. Three employees have birthdays matching today's date (2026-12-16) and auto-swipe every 3s
    expect(container.querySelector(".birthday-name")?.textContent).toBe(
      "Rahul Kumar",
    );
    expect(container.querySelectorAll(".carousel-dots button")).toHaveLength(3);
    act(() => vi.advanceTimersByTime(3000));
    expect(container.querySelector(".birthday-name")?.textContent).toBe(
      "Priya Nair",
    );
    act(() => vi.advanceTimersByTime(3000));
    expect(container.querySelector(".birthday-name")?.textContent).toBe(
      "Aarav Sharma",
    );
    act(() => vi.advanceTimersByTime(3000));
    expect(container.querySelector(".birthday-name")?.textContent).toBe(
      "Rahul Kumar",
    );

    // 5. Announcements match MOCK_ANNOUNCEMENTS
    const annTitles = Array.from(
      container.querySelectorAll(".ann-mini-title"),
    ).map((el) => el.textContent?.trim());
    expect(annTitles).toEqual(
      MOCK_ANNOUNCEMENTS.map((a) => `${a.title} · ${a.author}`),
    );
    expect(container.querySelector(".ann-mini-date")?.textContent?.trim()).toBe(
      "02 Nov 2026",
    );

    // 6. Clock-out time is computed from scheduled clock-in (09:00 AM) + Work Schedule Insights worked hours (7h 42m = 04:42 PM)
    const clockInBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((btn) => btn.textContent?.includes("Clock in"));
    await act(async () => {
      clockInBtn?.click();
      await Promise.resolve();
    });
    await flush();

    const clockOutBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((btn) => btn.textContent?.trim() === "Clock Out");
    await act(async () => {
      clockOutBtn?.click();
      await Promise.resolve();
    });
    await flush();

    expect(container.textContent).toContain("04:42 PM");
    expect(container.textContent).toContain("7h 42m");
  });

  it("includes 3 today-birthday mock records and excludes non-today dates", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T10:00:00Z"));
    const snapshot = API_ENDPOINTS.dashboard.getSnapshot.mockResponse();
    expect(snapshot.teamBirthdays.map((b) => b.name)).toEqual([
      "Rahul Kumar",
      "Priya Nair",
      "Aarav Sharma",
    ]);
    expect(snapshot.teamBirthdays.every((b) => b.dateLabel === "TODAY · DEC 16")).toBe(
      true,
    );
  });

  it("leaves Team Lead Dashboard Attendance Summary untouched with 3 categories", async () => {
    vi.spyOn(teamLeadService, "getDashboardSnapshot").mockResolvedValue(
      await teamLeadService.getDashboardSnapshot(),
    );
    vi.spyOn(teamLeadService, "getDirectoryMembers").mockResolvedValue([]);

    act(() => {
      root.render(
        <Provider store={store}>
          <MemoryRouter>
            <TeamLeadDashboardPage />
          </MemoryRouter>
        </Provider>,
      );
    });
    await flush();

    const summaryLabels = Array.from(
      container.querySelectorAll(".donut-stat-label"),
    ).map((el) => el.textContent?.trim());
    expect(summaryLabels).toEqual(["Present", "On leave", "Absent"]);
  });
});
