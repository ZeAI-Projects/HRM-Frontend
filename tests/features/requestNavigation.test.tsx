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

import { store } from "@/app/store";
import { AppRouter } from "@/app/router";
import { signInWithSso } from "@/features/authentication/authSlice";

const REQUEST_FORMS = [
  { listPath: "/leaves", button: "Request Leave", heading: "Request Leave" },
  {
    listPath: "/permissions",
    button: "Request Permission",
    heading: "Request Permission",
  },
  { listPath: "/wfh", button: "Request WFH", heading: "Request WFH" },
];

const REQUEST_LISTS = [
  { listPath: "/leaves", title: "Leaves" },
  { listPath: "/permissions", title: "Permissions" },
  { listPath: "/wfh", title: "Work From Home" },
];

describe("request form navigation", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    requestServiceMock.getRequests.mockResolvedValue([]);
    store.dispatch(
      signInWithSso.fulfilled(
        {
          isAuthenticated: true,
          user: {
            id: "employee-1",
            name: "John Doe",
            initials: "JD",
            email: "john@example.com",
            role: "Employee",
          },
          signedInAt: "2026-12-11T00:00:00.000Z",
        },
        "test-request-navigation",
      ),
    );
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.clearAllMocks();
  });

  it.each(REQUEST_FORMS)(
    "opens the $heading form from its request list",
    async ({ listPath, button, heading }) => {
      window.history.replaceState({}, "", listPath);
      root = createRoot(container);

      await act(async () => {
        root.render(
          <Provider store={store}>
            <AppRouter />
          </Provider>,
        );
        await Promise.resolve();
      });

      const requestButton = Array.from(
        container.querySelectorAll<HTMLButtonElement>("button"),
      ).find((item) => item.textContent?.trim() === button);
      expect(requestButton).not.toBeUndefined();

      await act(async () => {
        requestButton?.click();
        await Promise.resolve();
      });

      expect(container.querySelector("h1")?.textContent).toBe(heading);

      const backButton = container.querySelector<HTMLButtonElement>(
        ".page-back-button",
      );
      expect(backButton).not.toBeNull();
      await act(async () => {
        backButton?.click();
        await Promise.resolve();
      });
      expect(window.location.pathname).toBe(listPath);
    },
  );

  it.each(REQUEST_LISTS)(
    "$listPath grid always returns to the employee dashboard",
    async ({ listPath, title }) => {
      window.history.replaceState({}, "", "/profile");
      window.history.pushState({}, "", listPath);
      root = createRoot(container);

      await act(async () => {
        root.render(
          <Provider store={store}>
            <AppRouter />
          </Provider>,
        );
        await Promise.resolve();
      });

      expect(container.querySelector("h1")?.textContent).toBe(title);
      const backLink = container.querySelector<HTMLAnchorElement>(
        ".page-back-button",
      );
      expect(backLink?.getAttribute("href")).toBe("/dashboard");

      await act(async () => {
        backLink?.click();
        await Promise.resolve();
      });
      expect(window.location.pathname).toBe("/dashboard");
    },
  );

  it("returns direct request-detail URLs to their matching request grid", async () => {
    window.history.replaceState({}, "", "/leaves/direct-request");
    root = createRoot(container);

    await act(async () => {
      root.render(
        <Provider store={store}>
          <AppRouter />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Request not found");
    const backButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((button) => button.textContent?.trim() === "Back to requests");
    expect(backButton).toBeDefined();

    await act(async () => {
      backButton?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/leaves");
  });
});
