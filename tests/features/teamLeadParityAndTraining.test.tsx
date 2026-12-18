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

describe("Team Lead hover tooltip, shared UI parity, and Training workflow", () => {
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

  it("shows dynamic per-bar and per-employee hover comparison tooltips across Team Dashboard breakdown graphs", async () => {
    signInAs("team-lead");
    await renderAt(`${ROUTES.PERFORMANCE_DASHBOARD}?tab=team`);

    // Tooltip is hidden until a specific graph bar/point is hovered
    expect(container.querySelector(".tl-perf-compare")).toBeNull();

    const breakdowns = container.querySelectorAll(
      ".performance-dashboard__breakdown",
    );
    expect(breakdowns).toHaveLength(3);

    // Hover Sep 2026 bar vs Oct 2026 bar on Attendance & Punctuality
    const sepBarGroup = breakdowns[0].querySelector<SVGGElement>(
      'g[aria-label*="Sep 2026 attendance"]',
    );
    expect(sepBarGroup).toBeTruthy();
    act(() => {
      sepBarGroup!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    const sepTooltipText =
      breakdowns[0].querySelector(".tl-perf-compare")?.textContent ?? "";
    expect(sepTooltipText).toContain("Attendance & Punctuality");
    expect(sepTooltipText).toContain("vs Aug");
    expect(breakdowns[1].querySelector(".tl-perf-compare")).toBeNull();

    // Leave first chart before hovering third chart
    const svg0 = breakdowns[0].querySelector("svg");
    act(() => {
      svg0?.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    });

    // Hover Oct 2026 point on Quality graph -> shows Quality comparison tooltip
    const qualityOctPoint = breakdowns[2].querySelector<SVGGElement>(
      'g[aria-label*="Oct 2026 quality"]',
    );
    expect(qualityOctPoint).toBeTruthy();
    act(() => {
      qualityOctPoint!.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    const qualityTooltipText =
      breakdowns[2].querySelector(".tl-perf-compare")?.textContent ?? "";
    expect(qualityTooltipText).toContain("Quality");
    expect(qualityTooltipText).toContain("Average quality score");
    expect(qualityTooltipText).toContain("vs Sep");

    // Filter to a single employee -> hovered tooltip rows & average dynamically update
    const empSelectorBtn = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__trigger",
    );
    expect(empSelectorBtn).toBeTruthy();
    act(() => {
      empSelectorBtn!.click();
    });
    const clearBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".tl-emp-selector__links button",
      ),
    ).find((b) => b.textContent?.trim() === "Clear");
    act(() => {
      clearBtn?.click();
    });
    const firstBox = container.querySelector<HTMLInputElement>(
      '.tl-emp-selector__option input[type="checkbox"]',
    );
    act(() => {
      firstBox?.click();
    });
    const applyBtn = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__footer .tl-btn-apply",
    );
    act(() => {
      applyBtn?.click();
    });

    const qualityCard = container.querySelectorAll(
      ".performance-dashboard__breakdown",
    )[2];
    const filteredQualityPoint = qualityCard.querySelector<SVGGElement>(
      'g[aria-label*="Oct 2026 quality"]',
    );
    act(() => {
      filteredQualityPoint?.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true }),
      );
    });
    const filteredRows = qualityCard.querySelectorAll(
      ".tl-perf-compare .tl-perf-compare__row",
    );
    expect(filteredRows).toHaveLength(1);
  });

  it("applies Employee dashboard/portal improvements and TL role/name labels to shared TL screens without changing Employee screens", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.TEAM_LEAD_DASHBOARD);

    const shell = container.querySelector(".app-shell");
    expect(shell?.classList.contains("app-shell--team-lead")).toBe(true);
    expect(shell?.classList.contains("app-shell--employee")).toBe(false);
    expect(container.textContent).toContain("Present");
    expect(container.textContent).toContain("Leaves");
    expect(container.textContent).toContain("2(1)");
    expect(container.textContent).toContain("HR Policy Update");
    expect(container.querySelector(".dashboard-page--embedded")).not.toBeNull();

    // Switch to Team Dashboard to verify aligned Team Attendance bar chart & single Team Availability chevron
    const teamTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((b) => b.textContent?.trim() === "Team Dashboard");
    expect(teamTab).toBeTruthy();
    act(() => {
      teamTab!.click();
    });
    const firstBarCol = container.querySelector(".tl-bar-chart__col");
    const firstBarVal = firstBarCol?.querySelector<HTMLElement>(".tl-bar-chart__val");
    const firstBarRect = firstBarCol?.querySelector<HTMLElement>(".tl-bar-chart__rect");
    expect(firstBarRect?.style.height).toBeTruthy();
    expect(firstBarVal?.style.bottom).toContain(firstBarRect!.style.height);
    expect(
      container.querySelectorAll(".tl-availability-select-wrap .tl-availability-select__chevron"),
    ).toHaveLength(1);

    await renderAt(ROUTES.OFFBOARDING);
    expect(container.textContent).toContain("Maya Chen");
    expect(container.textContent).toContain("ZeAI002");
    expect(container.textContent).toContain("Team Lead");
    expect(container.textContent).toContain("Gray Williams - ZeAI004");

    await renderAt(ROUTES.LEAVES_REQUEST);
    expect(
      container.querySelector<HTMLInputElement>("#request-employee")?.value,
    ).toBe("Maya Chen");
    expect(
      container.querySelector<HTMLInputElement>("#request-employee-id")?.value,
    ).toBe("ZeAI002");
    expect(
      container.querySelector<HTMLInputElement>("#request-manager")?.value,
    ).toBe("Gray Williams");
    expect(
      Array.from(
        container.querySelectorAll(
          ".request-approval-flow ol li strong",
        ),
      ).map((stage) => stage.textContent),
    ).toEqual(["Requested", "HR Approval"]);

    await renderAt(ROUTES.PROFILE);
    expect(container.textContent).toContain("Maya Chen");
    expect(container.textContent).toContain("ZeAI002");
    expect(container.textContent).toContain("maya.chen@zeaisoft.com");

    // Verify Employee stays untouched
    await act(async () => {
      await store.dispatch(signOutSession());
    });
    signInAs("employee");
    await renderAt(ROUTES.OFFBOARDING);
    expect(container.textContent).toContain("John Doe");
    expect(container.textContent).toContain("ZeAI001");
    expect(container.textContent).toContain("Tech Trainee");
  });

  it("renders TL Team Training workflow with filters, submission view, feedback submission, and preserves Employee Training", async () => {
    signInAs("team-lead");
    await renderAt(ROUTES.RECRUITMENT_TRAINING);

    const viewMoreBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="View details for API Testing Essentials"]',
    );
    expect(viewMoreBtn).toBeTruthy();
    act(() => {
      viewMoreBtn!.click();
    });

    expect(container.textContent).toContain(
      "Team Training - API Testing Essentials",
    );
    expect(container.textContent).toContain("Aarav Menon");
    expect(container.textContent).toContain("ZeAI013");

    // Open Pending task details -> Feedback -> Submit
    const firstViewDetails = Array.from(
      container.querySelectorAll<HTMLButtonElement>("tbody tr button"),
    ).find((b) => b.textContent?.trim() === "View Details");
    expect(firstViewDetails).toBeTruthy();
    act(() => {
      firstViewDetails!.click();
    });

    const feedbackBtn = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(".ijp-modal button"),
    ).find((b) => b.textContent?.trim() === "Feedback");
    expect(feedbackBtn).toBeTruthy();
    act(() => {
      feedbackBtn!.click();
    });

    const scoreInput = document.body.querySelector<HTMLInputElement>(
      '.training-feedback-form input[type="number"]',
    );
    const feedbackArea = document.body.querySelector<HTMLTextAreaElement>(
      ".training-feedback-form textarea",
    );
    expect(scoreInput).toBeTruthy();
    expect(feedbackArea).toBeTruthy();

    const setVal = (
      el: HTMLInputElement | HTMLTextAreaElement,
      val: string,
    ) => {
      const proto =
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };

    act(() => {
      setVal(scoreInput!, "4");
      setVal(feedbackArea!, "Clear JSON schema and status validation.");
    });

    const form = document.body.querySelector<HTMLFormElement>(
      ".training-feedback-form",
    )!;
    act(() => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    expect(document.body.textContent).toContain("Feedback Submitted!");
    const gotItBtn = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Got it");
    act(() => {
      gotItBtn?.click();
    });

    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "Reviewed",
    );
  });
});
