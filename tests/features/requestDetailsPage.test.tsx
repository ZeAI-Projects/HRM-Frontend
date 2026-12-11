// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const requestServiceMock = vi.hoisted(() => ({
  getRequests: vi.fn(),
  cancelRequest: vi.fn(),
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  type Location,
} from "react-router-dom";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import type {
  EmployeeRequest,
} from "@/features/requests/types/request.types";

const requests: EmployeeRequest[] = [
  {
    id: "leave-partial",
    kind: "leave",
    title: "Family Function",
    description: "Attending a family function and assisting with arrangements.",
    projectName: "Project Phoenix",
    startDate: "2026-07-20",
    endDate: "2026-07-22",
    contactNumber: "+91 98765 43210",
    leaveType: "Casual",
    leaveDuration: "full",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-07-18",
    requestedTime: "09:15",
    teamLeadReviewedOn: "2026-07-18",
    status: "Pending",
    teamLeadApproval: "Approved",
    hrApproval: "Pending",
  },
  {
    id: "leave-approved",
    kind: "leave",
    title: "Medical appointment",
    description: "Doctor visit for an annual check-up.",
    projectName: "HR Operations",
    startDate: "2026-06-08",
    endDate: "2026-06-08",
    contactNumber: "+91 98765 43211",
    leaveType: "Sick",
    leaveDuration: "half",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Arjun Patel",
    managerId: "ZeAI003",
    requestedOn: "2026-06-04",
    requestedTime: "10:30",
    teamLeadReviewedOn: "2026-06-05",
    hrReviewedOn: "2026-06-06",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
  {
    id: "permission-pending",
    kind: "permission",
    title: "Personal appointment",
    description: "Requesting permission for a personal appointment during work hours.",
    projectName: "Project Phoenix",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    contactNumber: "+91 98765 43210",
    hours: 2,
    startTime: "14:00",
    endTime: "16:00",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-07-18",
    requestedTime: "09:15",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  {
    id: "permission-approved",
    kind: "permission",
    title: "Bank visit",
    description: "Visit the bank to update account documents.",
    projectName: "HR Operations",
    startDate: "2026-08-03",
    endDate: "2026-08-03",
    contactNumber: "+91 98765 43212",
    hours: 1,
    startTime: "11:00",
    endTime: "12:00",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Sofia Kim",
    managerId: "ZeAI004",
    requestedOn: "2026-07-31",
    requestedTime: "08:45",
    teamLeadReviewedOn: "2026-08-01",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Not sent",
  },
  {
    id: "wfh-partial",
    kind: "wfh",
    title: "Planned Work From Home",
    description: "Home internet installation and scheduled maintenance work during the day.",
    projectName: "Project Phoenix",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    contactNumber: "+91 98765 43210",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-07-18",
    requestedTime: "09:15",
    teamLeadReviewedOn: "2026-07-18",
    status: "Pending",
    teamLeadApproval: "Approved",
    hrApproval: "Pending",
  },
  {
    id: "wfh-pending",
    kind: "wfh",
    title: "Home office maintenance",
    description: "Work remotely while essential repairs are completed at home.",
    projectName: "People Experience",
    startDate: "2026-08-10",
    endDate: "2026-08-11",
    contactNumber: "+91 98765 43213",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Daniel Reed",
    managerId: "ZeAI005",
    requestedOn: "2026-08-06",
    requestedTime: "11:00",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
];

type RouteState = { backgroundLocation?: Location };

function TestRoutes() {
  const location = useLocation();
  const backgroundLocation = (location.state as RouteState | null)
    ?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation ?? location}>
        <Route path="/leaves" element={<RequestsPage kind="leave" />} />
        <Route
          path="/permissions"
          element={<RequestsPage kind="permission" />}
        />
        <Route path="/wfh" element={<RequestsPage kind="wfh" />} />
      </Routes>
      {backgroundLocation && (
        <Routes>
          <Route
            path="/leaves/:requestId"
            element={<RequestDetailsPage kind="leave" />}
          />
          <Route
            path="/permissions/:requestId"
            element={<RequestDetailsPage kind="permission" />}
          />
          <Route
            path="/wfh/:requestId"
            element={<RequestDetailsPage kind="wfh" />}
          />
        </Routes>
      )}
      <output data-testid="current-path">{location.pathname}</output>
    </>
  );
}

let container: HTMLDivElement;
let root: Root;

async function renderGrid(path: string) {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <TestRoutes />
      </MemoryRouter>,
    );
    await Promise.resolve();
  });
}

async function openRequest(title: string) {
  const row = Array.from(container.querySelectorAll<HTMLElement>("tbody tr")).find(
    (item) => item.textContent?.includes(title),
  );
  if (!row) throw new Error(`Missing request row: ${title}`);
  await act(async () => {
    row.click();
    await Promise.resolve();
  });
}

function hasButton(label: string) {
  return Array.from(container.querySelectorAll("button")).some(
    (button) => button.textContent?.trim() === label,
  );
}

function findButton(label: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll("button")).find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Missing button: ${label}`);
  return button;
}

async function clickButtonAndWait(label: string) {
  await act(async () => {
    findButton(label).click();
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function closeDetails() {
  const button = container.querySelector<HTMLButtonElement>(
    '[aria-label="Close request details"]',
  );
  if (!button) throw new Error("Missing close details button.");
  await act(async () => {
    button.click();
    await Promise.resolve();
  });
}

describe("request detail views", () => {
  beforeAll(() => {
    Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
      value: true,
      configurable: true,
    });
  });

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    requestServiceMock.getRequests.mockReset().mockResolvedValue(requests);
    requestServiceMock.cancelRequest.mockReset();
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("opens selected leave details and returns to the leave grid", async () => {
    await renderGrid("/leaves");
    await openRequest("Family Function");

    expect(container.textContent).toContain("Leave Details");
    expect(container.textContent).toContain("20 Jul 2026");
    expect(container.textContent).toContain("22 Jul 2026");
    expect(container.textContent).toContain("Revoke");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="current-path"]')?.textContent)
      .toBe("/leaves/leave-partial");

    await closeDetails();
    expect(container.textContent).toContain("My Leave Requests");
    expect(container.querySelector('[data-testid="current-path"]')?.textContent)
      .toBe("/leaves");

    await openRequest("Medical appointment");
    expect(container.textContent).toContain("Sick Leave");
    expect(container.textContent).toContain("08 Jun 2026");
    expect(hasButton("Revoke")).toBe(true);
  });

  it("confirms before revoking and shows success after the request is revoked", async () => {
    requestServiceMock.cancelRequest.mockResolvedValue({
      ...requests[0],
      status: "Cancelled",
    });
    await renderGrid("/leaves");
    await openRequest("Family Function");

    await clickButtonAndWait("Revoke");
    expect(container.textContent).toContain("Confirm Revoke Request");
    expect(requestServiceMock.cancelRequest).not.toHaveBeenCalled();

    const cancelButton = findButton("Cancel");
    act(() => {
      cancelButton.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      cancelButton.click();
    });
    expect(container.textContent).toContain("Leave Details");
    expect(container.querySelector('[data-testid="current-path"]')?.textContent)
      .toBe("/leaves/leave-partial");
    expect(requestServiceMock.cancelRequest).not.toHaveBeenCalled();

    await clickButtonAndWait("Revoke");
    await clickButtonAndWait("Confirm");
    expect(requestServiceMock.cancelRequest).toHaveBeenCalledWith(
      "leave-partial",
    );
    expect(container.textContent).toContain("Request Revoked");

    await clickButtonAndWait("Got it");
    expect(findButton("Revoke").disabled).toBe(true);
  });

  it("opens permission details and shows Revoke only after an approval", async () => {
    await renderGrid("/permissions");
    await openRequest("Personal appointment");

    expect(container.textContent).toContain("Permission Request Details");
    expect(container.textContent).toContain("2:00 PM");
    expect(hasButton("Revoke")).toBe(false);

    await closeDetails();
    await openRequest("Bank visit");
    expect(container.textContent).toContain("03 Aug 2026");
    expect(hasButton("Revoke")).toBe(true);
  });

  it("opens WFH details for the selected entry and reflects partial approval", async () => {
    await renderGrid("/wfh");
    await openRequest("Planned Work From Home");

    expect(container.textContent).toContain("Work From Home Request Details");
    expect(container.textContent).toContain("WFH Description");
    expect(container.textContent).toContain("9:15 AM");
    expect(hasButton("Revoke")).toBe(true);

    await closeDetails();
    await openRequest("Home office maintenance");
    expect(container.textContent).toContain("11 Aug 2026");
    expect(hasButton("Revoke")).toBe(false);
  });
});
