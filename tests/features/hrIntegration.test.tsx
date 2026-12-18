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
import { type DemoRoleId } from "@/features/authentication/roles";
import { authService } from "@/features/authentication/services/authService";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("HR Executive and HR Manager integration", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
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
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  async function signInAs(roleId: DemoRoleId, pathname: string) {
    await store.dispatch(signInWithSso(roleId));
    act(() => root.unmount());
    root = createRoot(container);
    window.history.replaceState({}, "", pathname);
    await act(async () => {
      root.render(
        <Provider store={store}>
          <AppRouter />
        </Provider>,
      );
      await new Promise((r) => setTimeout(r, 20));
    });
  }

  it("renders HR Executive Dashboard reusing personal Dashboard and Team Dashboard", async () => {
    await signInAs("hr-executive", ROUTES.HR_EXECUTIVE_DASHBOARD);

    expect(container.textContent).toContain("My Dashboard");
    expect(container.textContent).toContain("Team Dashboard");
    expect(container.textContent).toContain("Attendance Summary");

    const teamTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((button) => button.textContent?.includes("Team Dashboard"));
    expect(teamTab).toBeTruthy();

    await act(async () => {
      teamTab?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Team Size");
  });

  it("allows HR roles to access /team-directory while blocking Employee and Team Lead", async () => {
    await signInAs("hr-executive", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.TEAM_DIRECTORY);
    expect(container.textContent).toContain("Team Directory");

    await signInAs("employee", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.DASHBOARD);

    await signInAs("team-lead", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.TEAM_LEAD_DASHBOARD);
  });

  it("gates HR Manager exclusive routes (Onboarding, Configurations) from HR Executive", async () => {
    await signInAs("hr-executive", ROUTES.RECRUITMENT_ONBOARDING);
    expect(window.location.pathname).toBe(ROUTES.HR_EXECUTIVE_DASHBOARD);

    await signInAs("hr-executive", ROUTES.CONFIGURATIONS_SHIFTS);
    expect(window.location.pathname).toBe(ROUTES.HR_EXECUTIVE_DASHBOARD);

    await signInAs("hr-manager", ROUTES.RECRUITMENT_ONBOARDING);
    expect(window.location.pathname).toBe(ROUTES.RECRUITMENT_ONBOARDING);
    expect(container.textContent).toContain("Onboarding");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_SHIFTS);
    expect(window.location.pathname).toBe(ROUTES.CONFIGURATIONS_SHIFTS);
    expect(container.textContent).toContain("Shift Configuration");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING);
    expect(window.location.pathname).toBe(
      ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING,
    );
    expect(container.textContent).toContain("Activity Monitoring");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_MANAGE_FIELDS);
    expect(window.location.pathname).toBe(ROUTES.CONFIGURATIONS_MANAGE_FIELDS);
    expect(container.textContent).toContain("Manage Fields");
  });

  it("exposes Team Payroll, Manage Policies, and Team Offboarding tabs only for HR Manager", async () => {
    await signInAs("hr-executive", ROUTES.PAYROLL);
    expect(container.textContent).not.toContain("Team Payroll");

    await signInAs("hr-manager", ROUTES.PAYROLL);
    expect(container.textContent).toContain("Team Payroll");

    await signInAs("hr-manager", ROUTES.POLICIES);
    expect(container.textContent).toContain("Add Policy");

    await signInAs("hr-manager", ROUTES.OFFBOARDING);
    expect(container.textContent).toContain("Team Offboarding");
  });

  it("exposes Application Management and HR Performance for HR Executive and preserves IJP for Employee", async () => {
    await signInAs("employee", ROUTES.RECRUITMENT_IJP);
    expect(container.textContent).not.toContain("Application Management");

    await signInAs("hr-executive", ROUTES.RECRUITMENT_IJP);
    expect(container.textContent).toContain("Application Management");

    await signInAs("hr-executive", ROUTES.PERFORMANCE_DASHBOARD);
    expect(container.textContent).toContain("Performance Dashboard");
  });
});
