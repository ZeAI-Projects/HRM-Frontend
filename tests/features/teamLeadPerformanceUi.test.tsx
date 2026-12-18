// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRouter } from "@/app/router";
import { store } from "@/app/store";
import { ROUTES } from "@/constants/routes";
import {
  signInWithSso,
  signOutSession,
} from "@/features/authentication/authSlice";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("Team Lead Performance routes and UI integration", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    await act(async () => {
      await store.dispatch(signOutSession());
    });
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  function signInAs(role: "employee" | "team-lead") {
    const session = API_ENDPOINTS.auth.signIn.mockResponse({
      provider: "sso",
      role,
    });
    act(() => {
      store.dispatch(signInWithSso.fulfilled(session, `test-${role}`, role));
    });
  }

  async function renderAt(pathname: string) {
    act(() => root.unmount());
    root = createRoot(container);
    window.history.replaceState({}, "", pathname);
    await act(async () => {
      root.render(
        <Provider store={store}>
          <AppRouter />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
  }

  function clickButton(label: string) {
    const btn = Array.from(container.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === label,
    );
    expect(btn).toBeTruthy();
    act(() => {
      btn!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
  }

  it("renders Team Lead Performance Dashboard tabs (My Dashboard and Team Dashboard)", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.PERFORMANCE_DASHBOARD);

    expect(container.textContent).toContain("Performance Dashboard");
    expect(container.textContent).toContain("OVERALL PERFORMANCE PERCENTAGE");
    const currentMonth = new Date().toLocaleDateString("en-US", {
      month: "short",
    });
    const lastTrendColumn = () =>
      container.querySelector(
        ".performance-dashboard__trend-plot .performance-dashboard__trend-column:last-child",
      );
    expect(lastTrendColumn()?.getAttribute("aria-label")).toContain(
      currentMonth,
    );
    expect(container.textContent).toContain("Latest Feedback");
    expect(
      container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("My Dashboard");

    clickButton("Team Dashboard");
    expect(
      container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("Team Dashboard");
    expect(container.textContent).toContain("PERFORMANCE PERCENTAGE");
    expect(container.textContent).toContain("PRODUCTIVITY PERCENTAGE");
    expect(container.textContent).toContain("ATTENDANCE PERCENTAGE");
    expect(lastTrendColumn()?.getAttribute("aria-label")).toContain(
      currentMonth,
    );
    expect(container.textContent).not.toContain("Latest Feedback");
    const octTrendBar = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".performance-dashboard__trend-plot .performance-dashboard__trend-column",
      ),
    ).find((bar) => (bar.getAttribute("aria-label") ?? "").startsWith("Oct 2026:"));
    expect(octTrendBar).toBeTruthy();
    await act(async () => {
      octTrendBar?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      await Promise.resolve();
    });
    const trendTooltipText =
      container.querySelector("#performance-trend-tooltip")?.textContent ?? "";
    expect(trendTooltipText).toContain("Attendance & Punctuality");
    expect(trendTooltipText).toContain("Production / Delivery");
    expect(trendTooltipText).toContain("Quality");
    expect(trendTooltipText).toContain("Team Lead Review");
    expect(trendTooltipText).toContain("HR Review");
    const miniChart = container.querySelector<SVGSVGElement>(
      ".tl-perf-card .performance-dashboard__mini-chart",
    );
    const firstPoint = miniChart?.querySelector<SVGGElement>('[role="button"]');
    expect(firstPoint).toBeTruthy();
    await act(async () => {
      firstPoint?.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
      await Promise.resolve();
    });
    const compareAnchor = container.querySelector<HTMLElement>(
      ".tl-perf-card .tl-perf-compare-anchor",
    );
    expect(compareAnchor?.style.bottom).toContain("%");
    expect(compareAnchor?.style.top).toBe("");
    const compareTooltip = container.querySelector<HTMLElement>(
      ".tl-perf-card .tl-perf-compare",
    );
    expect(compareTooltip).toBeTruthy();
    await act(async () => {
      miniChart?.dispatchEvent(
        new MouseEvent("mouseleave", {
          bubbles: false,
          relatedTarget: compareTooltip,
        }),
      );
      await Promise.resolve();
    });
    expect(
      container.querySelector(".tl-perf-card .tl-perf-compare"),
    ).toBeTruthy();
    clickButton("My Dashboard");
    expect(
      container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("My Dashboard");
  });

  it("renders Team Lead Performance Feedback tabs and submits a pending team review", async () => {
    signInAs("team-lead");
    await renderAt(`${ROUTES.PERFORMANCE}?tab=team`);

    expect(container.textContent).toContain("Team Feedback");
    const pendingRow = Array.from(
      container.querySelectorAll("tbody tr"),
    ).find((tr) => tr.textContent?.includes("Pending"));
    expect(pendingRow).toBeTruthy();

    const pendingBtn = pendingRow!.querySelector("button");
    expect(pendingBtn).toBeTruthy();

    act(() => {
      pendingBtn!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });

    const modal = document.body.querySelector(".performance-feedback-modal");
    expect(modal).toBeTruthy();

    const inputs = Array.from(
      modal!.querySelectorAll<HTMLInputElement>("input[type='number']"),
    );
    const textarea = modal!.querySelector<HTMLTextAreaElement>("textarea");
    expect(inputs).toHaveLength(4);
    expect(textarea).toBeTruthy();

    const setInputValue = (el: HTMLInputElement | HTMLTextAreaElement, value: string) => {
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value")!.set!;
      act(() => {
        setter.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };

    ["4.5", "4", "4.5", "2"].forEach((val, idx) => setInputValue(inputs[idx], val));
    setInputValue(textarea!, "Strong consistent sprint delivery.");

    const form = modal!.querySelector("form")!;
    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 25));
    });

    expect(modal!.textContent).toContain("Team Lead Feedback");
    expect(modal!.textContent).toContain("Pending HR Review");
    expect(
      modal!.querySelectorAll(
        ".feedback-flow__line-segment.feedback-status--completed",
      ),
    ).toHaveLength(2);
  });

  it("opens pending feedback over Team Directory, stays on Cancel, and navigates to Team Performance on Submit", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.TEAM_LEAD_DIRECTORY);

    const openRaiseFeedbackModal = async () => {
      const actionButton = container.querySelector<HTMLButtonElement>(
        ".tl-kebab-btn",
      );
      expect(actionButton).toBeTruthy();
      await act(async () => {
        actionButton!.click();
        await Promise.resolve();
      });

      const raiseFeedbackButton = Array.from(
        container.querySelectorAll<HTMLButtonElement>(".tl-action-menu__btn"),
      ).find((button) => button.textContent?.trim() === "Raise Feedback");
      expect(raiseFeedbackButton).toBeTruthy();
      await act(async () => {
        raiseFeedbackButton!.click();
        await Promise.resolve();
        await Promise.resolve();
      });
    };

    await openRaiseFeedbackModal();

    // Opens modal with Team Directory grid still in the background
    expect(window.location.pathname).toBe(ROUTES.TEAM_LEAD_DIRECTORY);
    expect(container.querySelector(".tl-directory-table")).toBeTruthy();
    const modal = container.querySelector(".performance-feedback-modal");
    expect(modal?.textContent).toContain("Arjun Nair");
    expect(modal?.textContent).toContain("ZeAI005");
    expect(modal?.querySelector("form.tl-perf-form")).toBeTruthy();

    // Cancel without submission keeps user in Team Directory
    const cancelButton = Array.from(
      modal!.querySelectorAll<HTMLButtonElement>("button"),
    ).find((button) => button.textContent?.trim() === "Cancel");
    expect(cancelButton).toBeTruthy();
    await act(async () => {
      cancelButton!.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe(ROUTES.TEAM_LEAD_DIRECTORY);
    expect(container.querySelector(".performance-feedback-modal")).toBeNull();

    // Submit navigates to Team Performance grid
    await openRaiseFeedbackModal();
    const reopenModal = container.querySelector(".performance-feedback-modal")!;
    const inputs = Array.from(
      reopenModal.querySelectorAll<HTMLInputElement>("input[type='number']"),
    );
    const textarea = reopenModal.querySelector<HTMLTextAreaElement>("textarea")!;
    const setInputValue = (el: HTMLInputElement | HTMLTextAreaElement, value: string) => {
      const proto =
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value")!.set!;
      act(() => {
        setter.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };
    ["4", "4.5", "4", "2"].forEach((val, idx) => setInputValue(inputs[idx], val));
    setInputValue(textarea, "Completed all assigned sprint deliverables cleanly.");

    const form = reopenModal.querySelector("form")!;
    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 25));
    });

    expect(window.location.pathname).toBe(ROUTES.PERFORMANCE);
    expect(window.location.search).toBe("?tab=team");
    expect(container.textContent).toContain("Team Feedback");
  });

  it("opens My Performance by default and allows switching to Team Performance", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.PERFORMANCE);

    expect(container.textContent).toContain("My Feedback");
    expect(container.textContent).not.toContain("Team Feedback");

    clickButton("Team Performance");
    expect(container.textContent).toContain("Team Feedback");
    expect(container.textContent).not.toContain("My Feedback");

    clickButton("My Performance");
    expect(container.textContent).toContain("My Feedback");
  });

  it("hides Appraisals search bar for Team Lead and keeps Employee Appraisals and Performance intact", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.APPRAISALS);
    expect(container.querySelector(".performance-search")).toBeNull();

    await act(async () => {
      await store.dispatch(signOutSession());
    });
    signInAs("employee");
    await renderAt(ROUTES.APPRAISALS);
    expect(container.querySelector(".performance-search")).not.toBeNull();

    await renderAt(ROUTES.PERFORMANCE);
    expect(container.textContent).toContain("My Feedback");
    expect(container.textContent).not.toContain("Team Feedback");
  });
});
