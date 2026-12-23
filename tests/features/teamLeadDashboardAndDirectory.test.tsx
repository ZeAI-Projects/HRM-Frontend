// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestServiceMock = vi.hoisted(() => ({
  getRequests: vi.fn(),
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

import { AppRouter } from "@/app/router";
import { store } from "@/app/store";
import {
  signInWithSso,
  signOutSession,
} from "@/features/authentication/authSlice";
import { authService } from "@/features/authentication/services/authService";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import {
  performTlResetAttendance,
  setTlActiveTab,
} from "@/features/teamLead/teamLeadSlice";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("Team Lead dashboard, team directory, and resource profile", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    requestServiceMock.getRequests.mockResolvedValue([]);

    vi.spyOn(authService, "signIn").mockImplementation(async (payload) =>
      API_ENDPOINTS.auth.signIn.mockResponse(payload ?? { provider: "sso" }),
    );
    vi.spyOn(authService, "signOut").mockImplementation(async () => {
      API_ENDPOINTS.auth.signOut.mockResponse();
    });
    vi.spyOn(dashboardService, "getDashboard").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getSnapshot.mockResponse(),
    );

    await store.dispatch(signOutSession());
    await store.dispatch(performTlResetAttendance());
    store.dispatch(setTlActiveTab("personal"));

    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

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
    });
  }

  function signInAs(role: "employee" | "team-lead") {
    const session = API_ENDPOINTS.auth.signIn.mockResponse({
      provider: "sso",
      role,
    });
    store.dispatch(signInWithSso.fulfilled(session, `test-${role}`, role));
  }

  it("preserves Employee navigation without Team Directory while showing Team Directory for Team Lead", async () => {
    signInAs("employee");
    await renderAt("/dashboard");

    const employeeNavButtons = Array.from(
      container.querySelectorAll(".app-nav__trigger"),
    ).map((el) => el.textContent?.trim());
    expect(employeeNavButtons).not.toContain("Team Directory");
    expect(container.querySelector(".welcome-card h1")?.textContent).toContain(
      "John Doe",
    );

    await store.dispatch(signOutSession());
    signInAs("team-lead");
    await renderAt("/team-lead/dashboard");

    const tlNavButtons = Array.from(
      container.querySelectorAll(".app-nav__trigger"),
    ).map((el) => el.textContent?.trim());
    expect(tlNavButtons.slice(0, 2)).toEqual(["Dashboard", "Team Directory"]);
    expect(container.querySelector(".welcome-card h1")?.textContent).toBe(
      "Welcome back, Maya Chen!",
    );
    expect(container.querySelector(".role-pill")?.textContent).toBe(
      "Team Lead",
    );
  });

  it("lands TLs on their dashboard and defaults request modules to personal grids", async () => {
    signInAs("team-lead");
    await renderAt("/");

    expect(window.location.pathname).toBe("/team-lead/dashboard");

    for (const [path, teamLabel] of [
      ["/leaves", "Team Leaves"],
      ["/permissions", "Team Permissions"],
      ["/wfh", "Team WFH"],
    ]) {
      await renderAt(path);
      const tabs = Array.from(
        container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
      );
      const personalTab = tabs.find((button) =>
        button.textContent?.trim().startsWith("My "),
      );
      const teamTab = tabs.find(
        (button) => button.textContent?.trim() === teamLabel,
      );
      expect(personalTab?.getAttribute("aria-selected")).toBe("true");
      expect(teamTab?.getAttribute("aria-selected")).toBe("false");

      await act(async () => {
        teamTab?.click();
        await Promise.resolve();
      });
      expect(teamTab?.getAttribute("aria-selected")).toBe("true");
    }
  });

  it("supports TL My Dashboard clock-in/clock-out and Team Dashboard widgets & filters", async () => {
    signInAs("team-lead");
    await renderAt("/team-lead/dashboard");

    expect(
      container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("My Dashboard");

    // Personal clock-in -> clock-out updates hours without affecting Employee
    const clockInBtn = container.querySelector<HTMLButtonElement>(
      ".checkin-full-btn",
    );
    expect(clockInBtn).not.toBeNull();
    await act(async () => {
      clockInBtn?.click();
      await Promise.resolve();
    });

    const clockOutBtn = container.querySelector<HTMLButtonElement>(
      ".checkin-actions .btn-danger-soft",
    );
    await act(async () => {
      clockOutBtn?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("39h 12m");

    // Switch to Team Dashboard tab
    const teamTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((btn) => btn.textContent?.trim() === "Team Dashboard");
    expect(teamTab).toBeDefined();

    await act(async () => {
      teamTab?.click();
      await Promise.resolve();
    });

    const kpiValues = Array.from(
      container.querySelectorAll(".tl-kpi-card .tl-kpi-value"),
    ).map((el) => el.textContent?.trim());
    expect(kpiValues).toEqual(["12", "9", "2", "1", "75%"]);

    expect(container.textContent).toContain("Team Attendance");
    expect(container.textContent).toContain("Team Availability");
    expect(container.textContent).toContain("Team Members");
    expect(container.textContent).toContain("Team Updates");
    expect(container.textContent).toContain("Leave Approval Pending");

    // Filter Team Members using Clocked Status popover
    const membersFilterBtn = container.querySelector<HTMLButtonElement>(
      '.tl-members-card button[aria-label="Filter team members"]',
    );
    await act(async () => {
      membersFilterBtn?.click();
      await Promise.resolve();
    });

    const statusSelect = container.querySelector<HTMLSelectElement>(
      "#tl-members-status-select",
    );
    expect(statusSelect).not.toBeNull();
    await act(async () => {
      if (statusSelect) {
        statusSelect.value = "Not Yet";
        statusSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await Promise.resolve();
    });

    const applyMemberFilterBtn = container.querySelector<HTMLButtonElement>(
      ".tl-filter-popover .tl-btn-apply",
    );
    await act(async () => {
      applyMemberFilterBtn?.click();
      await Promise.resolve();
    });

    const visibleMemberRows = container.querySelectorAll(".tl-members-row");
    expect(visibleMemberRows).toHaveLength(1);
    expect(visibleMemberRows[0]?.textContent).toContain("Arjun Nair");

    // Open All Employees multi-select and apply 1 selected member
    const selectorTrigger = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__trigger",
    );
    await act(async () => {
      selectorTrigger?.click();
      await Promise.resolve();
    });

    const clearEmployeesBtn = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__links .tl-link-btn:not(.tl-link-btn--primary)",
    );
    await act(async () => {
      clearEmployeesBtn?.click();
      await Promise.resolve();
    });

    const firstCheckbox = container.querySelector<HTMLInputElement>(
      '.tl-emp-selector__option input[type="checkbox"]',
    );
    await act(async () => {
      firstCheckbox?.click();
      await Promise.resolve();
    });

    const applyEmployeesBtn = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__footer .tl-btn-apply",
    );
    await act(async () => {
      applyEmployeesBtn?.click();
      await Promise.resolve();
    });

    const updatedKpis = Array.from(
      container.querySelectorAll(".tl-kpi-card .tl-kpi-value"),
    ).map((el) => el.textContent?.trim());
    expect(updatedKpis[0]).toBe("1");

    const feedbackUpdate = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".tl-update-row"),
    ).find((button) => button.textContent?.includes("Feedback Pending"));
    expect(feedbackUpdate).toBeDefined();
    await act(async () => {
      feedbackUpdate?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/performance");
    expect(window.location.search).toBe("?tab=team");
  });

  it("renders Team Directory grid, hover project list, kebab actions, and read-only Resource Profile", async () => {
    signInAs("team-lead");
    await renderAt("/team-lead/dashboard");

    const dirNavBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".app-nav__trigger"),
    ).find((el) => el.textContent?.trim() === "Team Directory");
    expect(dirNavBtn).toBeDefined();

    await act(async () => {
      dirNavBtn?.click();
      await Promise.resolve();
    });

    expect(window.location.pathname).toBe("/team-lead/team-directory");
    expect(container.querySelector(".tl-page-header h1")?.textContent).toBe(
      "Team Directory",
    );
    expect(container.querySelectorAll(".tl-directory-table tbody tr")).toHaveLength(
      10,
    );
    expect(
      container.querySelector(".tl-directory-footer__summary")?.textContent,
    ).toBe("Showing 1 - 10 of 90 Employees");

    // Multi-project popover
    const multiProjectTrigger = container.querySelector<HTMLElement>(
      ".tl-project-trigger",
    );
    expect(multiProjectTrigger).toBeTruthy();
    expect(multiProjectTrigger?.getAttribute("aria-expanded")).toBeNull();
    expect(
      container.querySelector(".tl-project-popover")?.textContent,
    ).toContain("LabX");

    // Kebab row action menu (exact 5 actions from 17_TL)
    const kebabBtn =
      container.querySelector<HTMLButtonElement>(".tl-kebab-btn");
    await act(async () => {
      kebabBtn?.click();
      await Promise.resolve();
    });

    const menuItems = Array.from(
      document.body.querySelectorAll(".tl-action-menu__btn"),
    ).map((el) => el.textContent?.trim());
    expect(menuItems).toEqual([
      "Raise Feedback",
      "Leaves",
      "Permissions",
      "Performance",
      "Off-boarding",
    ]);

    // Clicking Raise Feedback on a completed TL feedback row (Meera Krishnan) opens Team Performance grid instead of a submitted modal
    const meeraMenuRow = Array.from(
      container.querySelectorAll(".tl-directory-table tbody tr"),
    ).find((row) => row.textContent?.includes("Meera Krishnan"));
    const meeraKebabBtn =
      meeraMenuRow?.querySelector<HTMLButtonElement>(".tl-kebab-btn");
    await act(async () => {
      meeraKebabBtn?.click();
      await Promise.resolve();
    });
    const meeraMenuItems = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(".tl-action-menu__btn"),
    );
    expect(meeraMenuItems.map((el) => el.textContent?.trim())).toEqual([
      "Raise Feedback",
      "Leaves",
      "Permissions",
      "Performance",
      "Off-boarding",
    ]);
    await act(async () => {
      meeraMenuItems[0]?.click();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/performance");
    expect(window.location.search).toBe("?tab=team");
    expect(container.textContent).toContain("Team Feedback");
    expect(container.querySelector(".performance-feedback-modal")).toBeNull();

    // Return to Team Directory to continue filter & Resource Profile checks
    await renderAt("/team-lead/team-directory");
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    // Filter popover opens with Projects collapsed and both TL + HR Feedback Status filters
    const dirFilterBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Open directory filters"]',
    );
    await act(async () => {
      dirFilterBtn?.click();
      await Promise.resolve();
    });

    const projectTrigger = container.querySelector<HTMLButtonElement>(
      ".tl-dir-project-trigger",
    );
    expect(projectTrigger?.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".tl-dir-project-checklist")).toBeNull();

    const tlFeedbackSelect = container.querySelector<HTMLSelectElement>(
      "#tl-dir-tl-feedback-select",
    );
    expect(tlFeedbackSelect).not.toBeNull();
    await act(async () => {
      if (tlFeedbackSelect) {
        tlFeedbackSelect.value = "Pending";
        tlFeedbackSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await Promise.resolve();
    });

    const dirClearOrApply = container.querySelector<HTMLButtonElement>(
      ".tl-dir-filter-popover .tl-btn-apply",
    );
    await act(async () => {
      dirClearOrApply?.click();
      await Promise.resolve();
    });

    const tlPendingRows = Array.from(
      container.querySelectorAll(".tl-directory-table tbody tr"),
    );
    expect(tlPendingRows.length).toBeGreaterThan(0);
    expect(
      tlPendingRows.every((row) => row.textContent?.includes("Pending")),
    ).toBe(true);

    await act(async () => {
      dirFilterBtn?.click();
      await Promise.resolve();
    });
    const resetTlFeedback = container.querySelector<HTMLSelectElement>(
      "#tl-dir-tl-feedback-select",
    );
    await act(async () => {
      if (resetTlFeedback) {
        resetTlFeedback.value = "";
        resetTlFeedback.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await Promise.resolve();
    });

    const feedbackSelect = container.querySelector<HTMLSelectElement>(
      "#tl-dir-feedback-select",
    );
    await act(async () => {
      if (feedbackSelect) {
        feedbackSelect.value = "Pending";
        feedbackSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await Promise.resolve();
    });

    const dirApplyBtn = container.querySelector<HTMLButtonElement>(
      ".tl-dir-filter-popover .tl-btn-apply",
    );
    await act(async () => {
      dirApplyBtn?.click();
      await Promise.resolve();
    });

    const filteredRows = Array.from(
      container.querySelectorAll(".tl-directory-table tbody tr"),
    );
    expect(filteredRows.length).toBeGreaterThan(0);
    expect(
      filteredRows.every((row) => row.textContent?.includes("Pending")),
    ).toBe(true);

    // Navigate to Resource Profile by clicking first employee name
    const empButton = container.querySelector<HTMLButtonElement>(
      ".tl-emp-cell-btn",
    );
    const empName = empButton?.querySelector("strong")?.textContent;
    await act(async () => {
      empButton?.click();
      await Promise.resolve();
    });

    expect(window.location.pathname).toContain("/team-lead/team-directory/");
    expect(container.querySelector(".profile-page__header h1")?.textContent).toBe(
      `${empName} - Profile`,
    );
    expect(container.textContent).toContain("Performance KPI");
    expect(container.textContent).toContain("Leave Summary");
    // Read-only sections have no Edit button on Resource Profile (18_TL)
    expect(container.querySelectorAll(".profile-edit-button")).toHaveLength(0);
    // Shows all 6 documents including Resume and 12th Mark Sheet
    expect(container.querySelectorAll(".profile-document")).toHaveLength(6);

    // Back button returns to Team Directory
    const backBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Back to Team Directory"]',
    );
    await act(async () => {
      backBtn?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/team-lead/team-directory");
  });

  it("keeps Employee My Profile editable even after TL Resource Profile readOnly support", async () => {
    signInAs("employee");
    await renderAt("/profile");

    expect(container.querySelector(".profile-page__header h1")?.textContent).toBe(
      "My Profile",
    );
    expect(
      container.querySelectorAll(".profile-edit-button").length,
    ).toBeGreaterThan(0);
  });

  it("syncs Team Directory Feedback Status and hover breakdown with Team Performance reviews", async () => {
    const { teamPerformanceService } = await import(
      "@/features/teamLead/services/teamPerformanceService"
    );
    signInAs("team-lead");
    await renderAt("/team-lead/team-directory");
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const getRow = (name: string) =>
      Array.from(container.querySelectorAll(".tl-directory-table tbody tr")).find(
        (row) => row.textContent?.includes(name),
      );

    // Arjun Nair (m=0): seed TL Pending, HR Not sent -> overall badge Pending
    const arjunRow = getRow("Arjun Nair");
    expect(arjunRow?.querySelector(".status-pill")?.textContent?.trim()).toBe(
      "Pending",
    );
    expect(
      arjunRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("Team Lead");
    expect(
      arjunRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("Pending");
    expect(
      arjunRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("HR Manager");
    expect(
      arjunRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("Not sent");

    // Siddharth Rao (m=5): TL Completed, HR Pending -> overall badge Pending
    const siddharthRow = getRow("Siddharth Rao");
    expect(siddharthRow?.querySelector(".status-pill")?.textContent?.trim()).toBe(
      "Pending",
    );
    expect(
      siddharthRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("Completed");
    expect(
      siddharthRow?.querySelector(".tl-feedback-popover")?.textContent,
    ).toContain("Pending");

    // Meera Krishnan (m=6): TL Completed, HR Completed -> overall badge Completed
    const meeraRow = getRow("Meera Krishnan");
    expect(meeraRow?.querySelector(".status-pill")?.textContent?.trim()).toBe(
      "Completed",
    );

    // Submitting feedback for Arjun Nair in Team Performance updates Directory hover breakdown
    const { reviews } = await teamPerformanceService.getTeam("Maya Chen");
    const arjunLatest = reviews
      .filter((r) => r.memberName === "Arjun Nair")
      .sort((a, b) => b.month.localeCompare(a.month))[0];
    await teamPerformanceService.submitReview(
      arjunLatest.id,
      {
        attendance: 4,
        delivery: 4,
        quality: 4,
        teamLead: 2,
        description: "Strong delivery.",
      },
      "Maya Chen",
    );

    await renderAt("/team-lead/team-directory");
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    const updatedArjunPopover =
      getRow("Arjun Nair")?.querySelector(".tl-feedback-popover")?.textContent ??
      "";
    expect(updatedArjunPopover).toContain("Completed");
    expect(updatedArjunPopover).toContain("Pending");
    expect(updatedArjunPopover).not.toContain("Not sent");
  });

  it("opens Off-boarding from Team Directory with the selected team member's record and Reports To", async () => {
    signInAs("team-lead");
    await renderAt("/team-lead/team-directory");
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const kebabBtn =
      container.querySelector<HTMLButtonElement>(".tl-kebab-btn");
    await act(async () => {
      kebabBtn?.click();
      await Promise.resolve();
    });

    const offboardingBtn = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(".tl-action-menu__btn"),
    ).find((btn) => btn.textContent?.trim() === "Off-boarding");
    expect(offboardingBtn).toBeDefined();

    await act(async () => {
      offboardingBtn?.click();
      await Promise.resolve();
    });

    expect(window.location.pathname).toBe("/offboarding");
    const summaryText =
      container.querySelector(".offboarding-employee-summary")?.textContent ?? "";
    expect(summaryText).toContain("Arjun Nair");
    expect(summaryText).toContain("Employee ID: ZeAI005");
    expect(summaryText).toContain("Product Engineering");
    expect(summaryText).toContain("Frontend Developer");
    expect(summaryText).toContain("Maya Chen - ZeAI002");
    expect(summaryText).toContain("18 Feb 2022");
    expect(summaryText).not.toContain("Gray Williams - ZeAI004");
  });
});
