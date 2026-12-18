// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRouter } from "@/app/router";
import { store } from "@/app/store";
import { AnnouncementsPage } from "@/features/announcements";
import { MOCK_ANNOUNCEMENTS } from "@/features/announcements/services/mockAnnouncementsData.js";
import {
  signInWithSso,
  signOutSession,
} from "@/features/authentication/authSlice";
import { authService } from "@/features/authentication/services/authService";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { FinancePayrollPage } from "@/features/payroll";
import { PERFORMANCE_FEEDBACK_RECORDS } from "@/features/performance/data/performanceFeedback.data";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { requestService } from "@/features/requests/services/requestService";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("employee notification targets", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    await store.dispatch(signOutSession());
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
    window.localStorage.clear();
  });

  async function renderRoutes(path: string, routes: React.ReactNode) {
    await act(async () => {
      root.render(
        <Provider store={store}>
          <MemoryRouter key={path} initialEntries={[path]}>
            <Routes>{routes}</Routes>
          </MemoryRouter>
        </Provider>,
      );
      await Promise.resolve();
    });
  }

  async function renderAppAt(pathname: string) {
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

  async function flushPromises() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  function signInAs(role: "employee" | "team-lead") {
    const session = API_ENDPOINTS.auth.signIn.mockResponse({
      provider: "sso",
      role,
    });
    store.dispatch(signInWithSso.fulfilled(session, `notif-${role}`, role));
  }

  it("uses matching source records and exact item routes for Employee notifications", async () => {
    const snapshot = API_ENDPOINTS.dashboard.getSnapshot.mockResponse();
    const notifications = snapshot.notifications;
    const byId = new Map(
      notifications.map((notification) => [notification.id, notification]),
    );
    const requests = await requestService.getRequests();
    const novemberFeedback = PERFORMANCE_FEEDBACK_RECORDS.find(
      (record) => record.month === "November 2026",
    );

    expect(byId.get("notif-1")).toMatchObject({
      title: MOCK_ANNOUNCEMENTS[0].title,
      description: `${MOCK_ANNOUNCEMENTS[0].author} · ${MOCK_ANNOUNCEMENTS[0].department} update.`,
      route: `/announcements/${MOCK_ANNOUNCEMENTS[0].id}`,
      time: "2 Nov 2026",
    });
    expect(byId.get("notif-3")).toMatchObject({
      title: MOCK_ANNOUNCEMENTS[1].title,
      description: `${MOCK_ANNOUNCEMENTS[1].author} · Team event notice.`,
      route: `/announcements/${MOCK_ANNOUNCEMENTS[1].id}`,
    });

    for (const [notificationId, requestId, kind] of [
      ["notif-2", "leave-2", "leave"],
      ["notif-5", "permission-2", "permission"],
      ["notif-6", "wfh-2", "wfh"],
    ] as const) {
      const request = requests.find(
        (record) => record.id === requestId && record.kind === kind,
      );
      expect(request?.status).toBe("Approved");
      expect(byId.get(notificationId)?.route).toBe(
        `/${kind === "leave" ? "leaves" : kind === "permission" ? "permissions" : "wfh"}/${requestId}`,
      );
      expect(byId.get(notificationId)?.description).toContain(request?.title);
      expect(byId.get(notificationId)?.description.length).toBeLessThan(70);
    }

    expect(novemberFeedback).toBeDefined();
    expect(byId.get("notif-7")?.route).toBe(
      "/performance?feedbackMonth=November%202026",
    );
    expect(byId.get("notif-7")?.description).toContain(novemberFeedback?.month);
    expect(byId.get("notif-7")?.description.length).toBeLessThan(70);
    expect(byId.get("notif-4")?.route).toBe(
      "/payroll?slipId=october-2026",
    );
  });

  it("opens all announcements, scrolls to and highlights the targeted announcement, and opens feedback & payroll targets", async () => {
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    await renderRoutes(
      `/announcements/${MOCK_ANNOUNCEMENTS[1].id}`,
      <>
        <Route
          path="/announcements/:announcementId"
          element={<AnnouncementsPage />}
        />
      </>,
    );
    expect(container.textContent).toContain(MOCK_ANNOUNCEMENTS[0].title);
    expect(container.textContent).toContain(MOCK_ANNOUNCEMENTS[1].title);
    const targetCard = container.querySelector(
      `#announcement-${MOCK_ANNOUNCEMENTS[1].id}`,
    );
    expect(targetCard?.classList.contains("is-highlighted")).toBe(true);
    expect(scrollIntoViewMock).toHaveBeenCalled();

    await renderRoutes(
      "/performance?feedbackMonth=November%202026",
      <>
        <Route
          path="/performance"
          element={<PerformancePage view="performance" />}
        />
      </>,
    );
    expect(
      container.querySelector('[role="dialog"]')?.textContent,
    ).toContain("November 2026");

    await renderRoutes(
      "/payroll?slipId=october-2026",
      <>
        <Route path="/payroll" element={<FinancePayrollPage />} />
      </>,
    );
    expect(container.textContent).toContain("Salary Slip");
    expect(container.textContent).toContain("October 2026");
  });

  it("marks notifications read and opens exact detail popups when clicking notifications from AppLayout", async () => {
    vi.spyOn(dashboardService, "getDashboard").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getSnapshot.mockResponse(),
    );
    vi.spyOn(dashboardService, "getNotifications").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getNotifications.mockResponse(),
    );
    vi.spyOn(dashboardService, "markNotificationRead").mockImplementation(
      async (id) => API_ENDPOINTS.dashboard.markNotificationRead.mockResponse(id),
    );
    vi.spyOn(requestService, "getRequests").mockImplementation(async () =>
      API_ENDPOINTS.requests.getAll.mockResponse(),
    );
    vi.spyOn(authService, "signOut").mockImplementation(async () => {
      API_ENDPOINTS.auth.signOut.mockResponse();
    });

    signInAs("employee");
    await renderAppAt("/dashboard");
    await flushPromises();

    // Scoped Employee CSS shell is enabled ONLY for Employee
    expect(
      container.querySelector(".app-shell")?.classList.contains("app-shell--employee"),
    ).toBe(true);

    async function clickNotificationByTitle(title: string) {
      const bellBtn = container.querySelector<HTMLButtonElement>(
        'button[aria-label="Notifications"]',
      );
      expect(bellBtn).not.toBeNull();
      await act(async () => {
        bellBtn?.click();
        await Promise.resolve();
      });

      const items = Array.from(
        container.querySelectorAll<HTMLButtonElement>(".notif-popover__item"),
      );
      const target = items.find((item) => item.textContent?.includes(title));
      expect(target).toBeDefined();

      await act(async () => {
        target?.click();
        await Promise.resolve();
      });
      await flushPromises();
    }

    // 1. Halloween announcement notification opens full Announcements list and scrolls to that announcement
    await clickNotificationByTitle(MOCK_ANNOUNCEMENTS[1].title);
    expect(dashboardService.markNotificationRead).toHaveBeenCalledWith("notif-3");
    expect(window.location.pathname).toBe(
      `/announcements/${MOCK_ANNOUNCEMENTS[1].id}`,
    );
    expect(container.querySelector("h1")?.textContent).toBe("Announcements");
    expect(container.textContent).toContain(MOCK_ANNOUNCEMENTS[0].title);
    expect(container.textContent).toContain(MOCK_ANNOUNCEMENTS[1].title);
    expect(
      container
        .querySelector(`#announcement-${MOCK_ANNOUNCEMENTS[1].id}`)
        ?.classList.contains("is-highlighted"),
    ).toBe(true);

    // 2. Approved Leave notification opens exact Leave Details dialog
    await clickNotificationByTitle("Leave approved");
    expect(window.location.pathname).toBe("/leaves/leave-2");
    expect(
      container.querySelector('[role="dialog"]#request-details-title') ??
        container.querySelector('[role="dialog"]'),
    ).not.toBeNull();
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Medical appointment",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "2-level approval",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Approval completed by Team Lead and HR.",
    );

    // 3. Approved Permission notification opens exact Permission Details dialog
    await clickNotificationByTitle("Permission approved");
    expect(window.location.pathname).toBe("/permissions/permission-2");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Family commitment",
    );

    // 4. Approved WFH notification opens exact WFH Details dialog
    await clickNotificationByTitle("Work from home approved");
    expect(window.location.pathname).toBe("/wfh/wfh-2");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Work From Home Request Summary",
    );

    // 5. Performance feedback notification opens exact Feedback Review modal
    await clickNotificationByTitle("Performance feedback updated");
    expect(window.location.pathname).toBe("/performance");
    expect(window.location.search).toBe("?feedbackMonth=November%202026");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Employee Feedback Details",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "November 2026",
    );

    // Portal filter popover gets employee-portal class
    const filterBtn = container.querySelector<HTMLButtonElement>(
      ".grid-filter-trigger",
    );
    expect(filterBtn).not.toBeNull();
    await act(async () => {
      filterBtn?.click();
      await Promise.resolve();
    });
    expect(document.body.querySelector(".grid-filter-popover.employee-portal")).not.toBeNull();

    // Non-Employee (Team Lead) does NOT receive app-shell--employee class
    await store.dispatch(signOutSession());
    signInAs("team-lead");
    window.localStorage.setItem(
      "zeka_tl_notifications",
      JSON.stringify([
        {
          id: "tl-n1",
          title: "Leave Request Approved",
          description: "A team member's leave request has been approved.",
          time: "10 min ago",
          read: false,
          route: "/leaves",
        },
      ]),
    );
    await renderAppAt("/team-lead/dashboard");
    await flushPromises();
    expect(
      container.querySelector(".app-shell")?.classList.contains("app-shell--employee"),
    ).toBe(false);

    const teamLeadBell = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Notifications"]',
    );
    await act(async () => {
      teamLeadBell?.click();
      await Promise.resolve();
    });
    const approvedLeaveNotification = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".notif-popover__item"),
    ).find((item) => item.textContent?.includes("Leave Request Approved"));
    expect(approvedLeaveNotification).toBeDefined();
    await act(async () => {
      approvedLeaveNotification?.click();
      await Promise.resolve();
    });
    await flushPromises();
    expect(window.location.pathname).toBe("/leaves/team-leave-1");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Personal appointment",
    );
  });

  it("shows mock notifications immediately when landing directly on a non-dashboard route like /leaves", async () => {
    window.localStorage.setItem("zeka_notifications", JSON.stringify({ broken: true }));
    vi.spyOn(dashboardService, "getNotifications").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getNotifications.mockResponse(),
    );
    vi.spyOn(requestService, "getRequests").mockImplementation(async () =>
      API_ENDPOINTS.requests.getAll.mockResponse(),
    );

    signInAs("employee");
    await renderAppAt("/leaves");
    await flushPromises();

    const bellBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Notifications"]',
    );
    expect(bellBtn).not.toBeNull();
    await act(async () => {
      bellBtn?.click();
      await Promise.resolve();
    });

    const items = container.querySelectorAll(".notif-popover__item");
    expect(items.length).toBeGreaterThanOrEqual(7);
    expect(container.textContent).not.toContain("No notifications right now.");
  });

  it("resolves approved Leave and Permission notifications when their stored request IDs differ", async () => {
    const snapshot = API_ENDPOINTS.dashboard.getSnapshot.mockResponse();
    const notifications = snapshot.notifications.map((notification) => ({
      ...notification,
      route:
        notification.id === "notif-2"
          ? "/leaves/old-leave-id"
          : notification.id === "notif-5"
            ? "/permissions/old-permission-id"
            : notification.id === "notif-6"
              ? "/wfh/old-wfh-id"
              : notification.route,
      description:
        ["notif-2", "notif-5", "notif-6"].includes(notification.id)
          ? "An approved request."
          : notification.description,
    }));
    const requests = API_ENDPOINTS.requests.getAll
      .mockResponse()
      .map((request) => ({
        ...request,
        id:
          request.id === "leave-2"
            ? "current-leave-id"
            : request.id === "permission-2"
              ? "current-permission-id"
              : request.id === "wfh-2"
                ? "current-wfh-id"
              : request.id,
      }));

    vi.spyOn(dashboardService, "getDashboard").mockImplementation(async () => ({
      ...snapshot,
      notifications,
    }));
    vi.spyOn(dashboardService, "getNotifications").mockResolvedValue(
      notifications,
    );
    vi.spyOn(dashboardService, "markNotificationRead").mockImplementation(
      async (id) =>
        notifications.map((notification) =>
          notification.id === id
            ? { ...notification, read: true }
            : notification,
        ),
    );
    vi.spyOn(requestService, "getRequests").mockResolvedValue(requests);

    signInAs("employee");
    await renderAppAt("/dashboard");
    await flushPromises();

    async function clickNotificationByTitle(title: string) {
      await act(async () => {
        container
          .querySelector<HTMLButtonElement>('button[aria-label="Notifications"]')
          ?.click();
        await Promise.resolve();
      });
      const target = Array.from(
        container.querySelectorAll<HTMLButtonElement>(".notif-popover__item"),
      ).find((item) => item.textContent?.includes(title));
      expect(target).toBeDefined();
      await act(async () => {
        target?.click();
        await Promise.resolve();
      });
      await flushPromises();
    }

    await clickNotificationByTitle("Leave approved");
    expect(window.location.pathname).toBe("/leaves/current-leave-id");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Leave Description",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Medical appointment",
    );

    await clickNotificationByTitle("Permission approved");
    expect(window.location.pathname).toBe(
      "/permissions/current-permission-id",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Permission Description",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Family commitment",
    );

    await clickNotificationByTitle("Work from home approved");
    expect(window.location.pathname).toBe("/wfh/current-wfh-id");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Work From Home Request Summary",
    );
  });

  it("resets Employee notifications to unread with the dashboard demo", () => {
    API_ENDPOINTS.dashboard.markAllNotificationsRead.mockResponse();
    expect(
      API_ENDPOINTS.dashboard.getNotifications
        .mockResponse()
        .every((notification) => notification.read),
    ).toBe(true);

    API_ENDPOINTS.dashboard.resetAttendanceDemo.mockResponse();

    expect(
      API_ENDPOINTS.dashboard.getNotifications
        .mockResponse()
        .every((notification) => !notification.read),
    ).toBe(true);
  });

  it("resets Team Lead notifications to unread with the dashboard demo", async () => {
    const { teamLeadService } = await import(
      "@/features/teamLead/services/teamLeadService"
    );
    await teamLeadService.markAllNotificationsRead();

    const snapshot = await teamLeadService.resetAttendanceDemo();

    expect(
      snapshot.personal.notifications.every(
        (notification) => !notification.read,
      ),
    ).toBe(true);
  });

  it("routes Team Lead notifications to specific announcements, payslip details, and TL own approved request details", async () => {
    vi.spyOn(requestService, "getRequests").mockImplementation(async () =>
      API_ENDPOINTS.requests.getAll.mockResponse(),
    );
    signInAs("team-lead");
    await renderAppAt("/team-lead/dashboard");
    await flushPromises();

    async function clickTlNotificationByTitle(title: string) {
      await act(async () => {
        container
          .querySelector<HTMLButtonElement>('button[aria-label="Notifications"]')
          ?.click();
        await Promise.resolve();
      });
      const target = Array.from(
        container.querySelectorAll<HTMLButtonElement>(".notif-popover__item"),
      ).find((item) => item.textContent?.includes(title));
      expect(target).toBeDefined();
      await act(async () => {
        target?.click();
        await Promise.resolve();
      });
      await flushPromises();
    }

    // 1. TL announcement notification follows Employee announcement scroll & highlight behavior
    await clickTlNotificationByTitle(MOCK_ANNOUNCEMENTS[1].title);
    expect(window.location.pathname).toBe(
      `/announcements/${MOCK_ANNOUNCEMENTS[1].id}`,
    );
    expect(container.querySelectorAll(".announcement-card").length).toBe(
      MOCK_ANNOUNCEMENTS.length,
    );
    expect(
      container
        .querySelector(`#announcement-${MOCK_ANNOUNCEMENTS[1].id}`)
        ?.classList.contains("is-highlighted"),
    ).toBe(true);

    // 2. TL Payslip Available notification opens the specific October 2026 payslip details view
    await clickTlNotificationByTitle("Payslip Available");
    expect(window.location.pathname).toBe("/payroll");
    expect(window.location.search).toBe("?slipId=october-2026");
    expect(container.textContent).toContain("Salary Slip");
    expect(container.textContent).toContain("October 2026");
    expect(container.textContent).toContain("Net Pay");

    // 3. TL's own approved Leave notification opens exact Leave Details dialog for TL
    await clickTlNotificationByTitle("Leave approved");
    expect(window.location.pathname).toBe("/leaves/leave-2");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Medical appointment",
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Maya Chen",
    );

    // 4. TL's own approved Permission notification opens exact Permission Details dialog for TL
    await clickTlNotificationByTitle("Permission approved");
    expect(window.location.pathname).toBe("/permissions/permission-2");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Family commitment",
    );

    // 5. TL's own approved WFH notification opens exact WFH Details dialog for TL
    await clickTlNotificationByTitle("Work from home approved");
    expect(window.location.pathname).toBe("/wfh/wfh-4");
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Bank visit",
    );
  });
});
