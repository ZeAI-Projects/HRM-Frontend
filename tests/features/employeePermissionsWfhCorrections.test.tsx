// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { store } from "@/app/store";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { requestService } from "@/features/requests/services/requestService";
import type { EmployeeRequest } from "@/features/requests/types/request.types";
import {
  getMinimumRequestDate,
  getRequestValidationErrors,
} from "@/features/requests/validation/requestValidation";

const MOCK_REQUESTS: EmployeeRequest[] = [
  {
    id: "perm-1",
    kind: "permission",
    title: "Personal appointment",
    description: "Doctor visit",
    projectName: "Project Phoenix",
    startDate: "2026-11-02",
    endDate: "2026-11-02",
    contactNumber: "+91 98765 43210",
    hours: 1.5,
    startTime: "10:00",
    endTime: "11:30",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-11-01",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  {
    id: "wfh-1",
    kind: "wfh",
    title: "Internet maintenance",
    description: "Work from home during fiber upgrade",
    projectName: "Project Phoenix",
    startDate: "2026-11-05",
    endDate: "2026-11-06",
    contactNumber: "+91 98765 43211",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-11-01",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
];

function setInputValue(
  input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  value: string,
) {
  const proto =
    input instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : input instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  act(() => {
    setter?.call(input, value);
    input.dispatchEvent(
      new Event(input instanceof HTMLSelectElement ? "change" : "input", {
        bubbles: true,
      }),
    );
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("Employee Permissions & WFH corrections", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    vi.spyOn(requestService, "getRequests").mockResolvedValue(MOCK_REQUESTS);
    vi.spyOn(requestService, "createRequest").mockImplementation(
      async (payload) => ({
        ...MOCK_REQUESTS[0],
        ...payload,
        id: "created-1",
      }),
    );
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  it("closes open filter popup when navigating between Permissions and WFH and omits 'Not sent' from TL Approval", async () => {
    let navTo: (to: string) => void = () => undefined;

    function NavCapture() {
      navTo = useNavigate();
      return null;
    }

    await act(async () => {
      root.render(
        <Provider store={store}>
          <MemoryRouter initialEntries={["/permissions"]}>
            <NavCapture />
            <Routes>
              <Route
                path="/permissions"
                element={<RequestsPage key="permission" kind="permission" />}
              />
              <Route
                path="/wfh"
                element={<RequestsPage key="wfh" kind="wfh" />}
              />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    // Open Permissions filter
    act(() => {
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Filter requests"]')
        ?.click();
    });
    const permDrawer = container.querySelector(".request-filter-drawer");
    expect(permDrawer).not.toBeNull();

    // TL Approval options do not include "Not sent"
    const tlSelect = Array.from(permDrawer?.querySelectorAll("label") ?? [])
      .find((l) => l.querySelector("span")?.textContent === "TL Approval")
      ?.querySelector("select");
    const tlOptions = Array.from(tlSelect?.options ?? []).map((o) => o.value);
    expect(tlOptions).not.toContain("Not sent");

    // Bidirectional date validation inside Permissions filter
    const permFrom = permDrawer?.querySelector<HTMLInputElement>(
      'input[aria-label="From date"]',
    );
    const permTo = permDrawer?.querySelector<HTMLInputElement>(
      'input[aria-label="To date"]',
    );
    if (!permFrom || !permTo) {
      throw new Error("Missing permission filter date inputs.");
    }
    setInputValue(permTo, "2026-11-04");
    expect(permFrom.max).toBe("2026-11-04");
    setInputValue(permFrom, "2026-11-10");
    // End date clears when Start date becomes later than End date
    expect(permTo.value).toBe("");

    // Navigate to WFH: WFH filter must start closed!
    await act(async () => {
      navTo("/wfh");
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(container.querySelector(".request-filter-drawer")).toBeNull();
    expect(container.textContent).toContain("WFH Requests");

    // Open WFH filter, test bidirectional date validation and Clear
    act(() => {
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Filter requests"]')
        ?.click();
    });
    const wfhDrawer = container.querySelector(".request-filter-drawer");
    expect(wfhDrawer).not.toBeNull();
    const wfhStart = wfhDrawer?.querySelector<HTMLInputElement>(
      'input[aria-label="Start date"]',
    );
    const wfhEnd = wfhDrawer?.querySelector<HTMLInputElement>(
      'input[aria-label="End date"]',
    );
    if (!wfhStart || !wfhEnd) {
      throw new Error("Missing WFH filter date inputs.");
    }
    setInputValue(wfhStart, "2026-11-06");
    expect(wfhEnd.min).toBe("2026-11-06");
    setInputValue(wfhEnd, "2026-11-03");
    expect(wfhStart.value).toBe("");
  });

  it("keeps WFH actions enabled while the request status is pending", async () => {
    vi.mocked(requestService.getRequests).mockResolvedValueOnce([
      {
        ...MOCK_REQUESTS[1],
        status: "Pending",
        teamLeadApproval: "Approved",
        hrApproval: "Pending",
      },
    ]);

    await act(async () => {
      root.render(
        <Provider store={store}>
          <MemoryRouter initialEntries={["/wfh"]}>
            <Routes>
              <Route
                path="/wfh"
                element={<RequestsPage kind="wfh" />}
              />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      container.querySelector<HTMLButtonElement>(
        'button[aria-label="Edit Internet maintenance"]',
      )?.disabled,
    ).toBe(false);
    expect(
      container.querySelector<HTMLButtonElement>(
        'button[aria-label="Delete Internet maintenance"]',
      )?.disabled,
    ).toBe(false);
  });

  it("renders Duration Hours as a text input and validates 0.25-hour increments only", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <RequestFormPage kind="permission" />
        </MemoryRouter>,
      );
    });

    const hoursInput =
      container.querySelector<HTMLInputElement>("#request-hours");
    expect(hoursInput?.type).toBe("text");

    const baseDraft = {
      kind: "permission" as const,
      title: "Doctor visit",
      description: "Routine checkup",
      projectName: "Project Phoenix",
      startDate: getMinimumRequestDate("permission"),
      endDate: getMinimumRequestDate("permission"),
      contactNumber: "+91 98765 43210",
      leaveType: "",
      leaveDuration: "full" as const,
      hours: "1",
      startTime: "10:00",
      endTime: "11:00",
    };

    for (const valid of ["0", "0.25", "0.5", "0.75", "1", "1.25", "1.5", "1.75", "2"]) {
      expect(
        getRequestValidationErrors({ ...baseDraft, hours: valid }).hours,
      ).toBeUndefined();
    }

    for (const invalid of ["0.1", "0.3", "0.6", "1.1", "-0.5", "abc"]) {
      expect(
        getRequestValidationErrors({ ...baseDraft, hours: invalid }).hours,
      ).toBeTruthy();
    }
  });

  it("enforces bidirectional start/end date rules on WFH request form", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <RequestFormPage kind="wfh" />
        </MemoryRouter>,
      );
    });

    const startInput = container.querySelector<HTMLInputElement>(
      "#request-start-date",
    );
    const endInput =
      container.querySelector<HTMLInputElement>("#request-end-date");
    if (!startInput || !endInput) {
      throw new Error("Missing WFH form date inputs.");
    }

    // Start date has no min/max restriction when End Date is not selected
    expect(startInput.min).toBe("");
    expect(startInput.max).toBe("");

    setInputValue(endInput, "2026-12-20");
    expect(startInput.max).toBe("2026-12-20");

    setInputValue(startInput, "2026-12-25");
    expect(endInput.value).toBe("");
    expect(endInput.min).toBe("2026-12-25");

    setInputValue(endInput, "2026-12-24");
    expect(startInput.value).toBe("");
  });

  it("displays Not started center dot indicator in WFH Approval Flow details", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/wfh/wfh-1"]}>
          <Routes>
            <Route path="/wfh/:requestId" element={<RequestDetailsPage kind="wfh" />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      await Promise.resolve();
    });

    const notStartedDot = container.querySelector(
      ".request-details-card--wfh .request-detail-approvals li.is-not-started .request-detail-approval__indicator > span",
    );
    expect(notStartedDot).not.toBeNull();
  });
});
