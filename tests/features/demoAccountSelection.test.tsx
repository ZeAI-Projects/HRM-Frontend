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
import {
  DEMO_ROLES,
  type DemoRoleId,
} from "@/features/authentication/roles";
import { authService } from "@/features/authentication/services/authService";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("demo account selection and role SSO routing", () => {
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

  it("renders Demo Account Selection first at / with the exact five roles and no HR Admin role", async () => {
    await renderAt("/");

    expect(container.querySelector(".demo-main__header h2")?.textContent).toBe(
      "Choose a demo account",
    );

    const roleTitles = Array.from(
      container.querySelectorAll(".demo-role-card h3"),
    ).map((heading) => heading.textContent?.trim());

    expect(roleTitles).toEqual([
      "Employee",
      "Team Lead",
      "HR Executive",
      "HR Manager",
      "Super Admin",
    ]);
    expect(container.textContent).not.toContain("HR Admin");
  });

  it.each(DEMO_ROLES)(
    "routes $label selection to $ssoRoute, signs in via SSO, and lands on $dashboardRoute",
    async (roleConfig) => {
      await renderAt("/");

      const roleButton = Array.from(
        container.querySelectorAll<HTMLButtonElement>(".demo-role-card"),
      ).find((button) => button.textContent?.includes(roleConfig.label));
      expect(roleButton).toBeDefined();

      await act(async () => {
        roleButton?.click();
        await Promise.resolve();
      });

      expect(window.location.pathname).toBe(roleConfig.ssoRoute);
      expect(container.querySelector(".sso-badge")?.textContent).toContain(
        roleConfig.workspaceLabel,
      );
      expect(container.querySelector(".sso-card h2")?.textContent).toBe(
        "Welcome to ZeKA",
      );

      const loginButton =
        container.querySelector<HTMLButtonElement>(".sso-login-btn");
      expect(loginButton).not.toBeNull();

      await act(async () => {
        loginButton?.click();
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(authService.signIn).toHaveBeenCalledWith({
        provider: "sso",
        role: roleConfig.id,
      });
      expect(window.location.pathname).toBe(roleConfig.dashboardRoute);
      expect(
        JSON.parse(window.localStorage.getItem("zeka_auth_session") ?? "{}"),
      ).toMatchObject({
        isAuthenticated: true,
        user: {
          demoRole: roleConfig.id,
          name: roleConfig.user.name,
        },
      });
    },
  );

  it("preserves direct /login Employee SSO flow", async () => {
    await renderAt("/login");

    expect(container.querySelector(".sso-badge")?.textContent).toContain(
      "Employee Workspace",
    );

    const loginButton =
      container.querySelector<HTMLButtonElement>(".sso-login-btn");
    await act(async () => {
      loginButton?.click();
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(window.location.pathname).toBe("/dashboard");
  });

  it("supports direct SSO URL access and redirects unauthenticated protected routes to /", async () => {
    await renderAt("/team-lead/dashboard");
    expect(window.location.pathname).toBe("/");
    expect(container.querySelector(".demo-main__header h2")?.textContent).toBe(
      "Choose a demo account",
    );

    await renderAt("/login/hr-manager");
    expect(window.location.pathname).toBe("/login/hr-manager");
    expect(container.querySelector(".sso-badge")?.textContent).toContain(
      "HR Manager Workspace",
    );
  });

  it.each<{ roleId: DemoRoleId; expectedPath: string; expectedRoleText: string }>([
    {
      roleId: "employee",
      expectedPath: "/dashboard",
      expectedRoleText: "Tech Trainee",
    },
    {
      roleId: "team-lead",
      expectedPath: "/team-lead/dashboard",
      expectedRoleText: "Team Lead",
    },
    {
      roleId: "hr-executive",
      expectedPath: "/hr-executive/dashboard",
      expectedRoleText: "HR Executive",
    },
    {
      roleId: "hr-manager",
      expectedPath: "/hr-manager/dashboard",
      expectedRoleText: "HR Manager",
    },
    {
      roleId: "super-admin",
      expectedPath: "/super-admin/dashboard",
      expectedRoleText: "Super Admin",
    },
  ])(
    "restores $roleId session on refresh and keeps the user on $expectedPath",
    async ({ roleId, expectedPath, expectedRoleText }) => {
      const session = API_ENDPOINTS.auth.signIn.mockResponse({
        provider: "sso",
        role: roleId,
      });
      store.dispatch(
        signInWithSso.fulfilled(session, `refresh-${roleId}`, roleId),
      );

      await renderAt(expectedPath);
      expect(window.location.pathname).toBe(expectedPath);
      expect(container.textContent).toContain(expectedRoleText);

      // Navigating to / while authenticated redirects back to the role dashboard
      await renderAt("/");
      expect(window.location.pathname).toBe(expectedPath);
    },
  );
});
