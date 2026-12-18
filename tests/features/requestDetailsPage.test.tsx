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
  deleteRequest: vi.fn(),
  revokeRequest: vi.fn(),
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
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import type { EmployeeRequest } from "@/features/requests/types/request.types";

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
    description:
      "Requesting permission for a personal appointment during work hours.",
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
    description:
      "Home internet installation and scheduled maintenance work during the day.",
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

const gridRequests: EmployeeRequest[] = [
  ...requests,
  {
    ...requests[0],
    id: "leave-other-employee",
    title: "Other employee leave",
    employeeName: "Avery Smith",
    employeeId: "ZeAI999",
  },
  {
    ...requests[2],
    id: "permission-other-employee",
    title: "Other employee permission",
    employeeName: "Avery Smith",
    employeeId: "ZeAI999",
  },
  {
    ...requests[4],
    id: "wfh-other-employee",
    title: "Other employee WFH",
    employeeName: "Avery Smith",
    employeeId: "ZeAI999",
  },
  {
    ...requests[2],
    id: "permission-status-mismatch",
    title: "Permission awaiting HR",
    status: "Approved",
    hrApproval: "Pending",
  },
  {
    ...requests[2],
    id: "permission-status-rejected",
    title: "Rejected permission",
    status: "Rejected",
    hrApproval: "Not sent",
  },
];

const editableGridRequests: EmployeeRequest[] = [
  ...gridRequests,
  {
    ...requests[0],
    id: "leave-editable",
    title: "Editable leave",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
];

type RouteState = { backgroundLocation?: Location };

function TestRoutes({ isTeamLead = false }: { isTeamLead?: boolean }) {
  const location = useLocation();
  const backgroundLocation = (location.state as RouteState | null)
    ?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation ?? location}>
        <Route
          path="/leaves"
          element={
            <RequestsPage kind="leave" showTeamRequests={isTeamLead} />
          }
        />
        <Route
          path="/permissions"
          element={
            <RequestsPage kind="permission" showTeamRequests={isTeamLead} />
          }
        />
        <Route
          path="/wfh"
          element={<RequestsPage kind="wfh" showTeamRequests={isTeamLead} />}
        />
        <Route
          path="/leaves/request"
          element={<RequestFormPage kind="leave" />}
        />
        <Route
          path="/permissions/request"
          element={<RequestFormPage kind="permission" />}
        />
        <Route path="/wfh/request" element={<RequestFormPage kind="wfh" />} />
      </Routes>
      {backgroundLocation && (
        <Routes>
          <Route
            path="/leaves/:requestId"
            element={
              <RequestDetailsPage kind="leave" isTeamLead={isTeamLead} />
            }
          />
          <Route
            path="/permissions/:requestId"
            element={
              <RequestDetailsPage
                kind="permission"
                isTeamLead={isTeamLead}
              />
            }
          />
          <Route
            path="/wfh/:requestId"
            element={
              <RequestDetailsPage kind="wfh" isTeamLead={isTeamLead} />
            }
          />
        </Routes>
      )}
      <output data-testid="current-path">{location.pathname}</output>
    </>
  );
}

let container: HTMLDivElement;
let root: Root;

async function renderGrid(path: string, isTeamLead = false) {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <TestRoutes isTeamLead={isTeamLead} />
      </MemoryRouter>,
    );
    await Promise.resolve();
  });
}

async function openRequest(title: string) {
  const row = Array.from(
    container.querySelectorAll<HTMLElement>("tbody tr"),
  ).find((item) => item.textContent?.includes(title));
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
    requestServiceMock.getRequests.mockReset().mockResolvedValue(gridRequests);
    requestServiceMock.deleteRequest.mockReset().mockResolvedValue(undefined);
    requestServiceMock.revokeRequest.mockReset().mockResolvedValue(undefined);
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
    expect(container.textContent).toContain("Total Duration");
    expect(container.textContent).toContain("3 Days");
    expect(
      Array.from(container.querySelectorAll(".request-detail-summary dt")).map(
        (label) => label.textContent,
      ),
    ).toEqual([
      "Leave Title",
      "Employee Name",
      "Employee ID",
      "Project Name",
      "Leave Type",
      "Leave Duration",
      "Total Duration",
      "Start Date",
      "End Date",
      "Reports To",
      "Emergency / Alternative Contact",
    ]);
    expect(
      Array.from(container.querySelectorAll(".request-detail-approval")).map(
        (stage) => {
          if (stage.classList.contains("is-pending")) return "pending";
          if (stage.classList.contains("is-complete")) return "complete";
          return "other";
        },
      ),
    ).toEqual(["complete", "complete", "pending"]);
    expect(container.textContent).toContain(
      "Approval completed by Team Lead. Awaiting HR approval.",
    );
    expect(container.textContent).not.toContain("Cancel request");
    expect(hasButton("Revoke")).toBe(true);
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    expect(
      container.querySelector('[data-testid="current-path"]')?.textContent,
    ).toBe("/leaves/leave-partial");

    await closeDetails();
    expect(container.textContent).toContain("My Leave Requests");
    expect(
      container.querySelector('[data-testid="current-path"]')?.textContent,
    ).toBe("/leaves");

    await openRequest("Medical appointment");
    expect(container.textContent).toContain("Sick Leave");
    expect(container.textContent).toContain("08 Jun 2026");
    expect(hasButton("Revoke")).toBe(true);
  });

  it.each([
    ["leave", "/leaves", "Family Function"],
    ["permission", "/permissions", "Personal appointment"],
    ["wfh", "/wfh", "Planned Work From Home"],
  ] as const)(
    "shows Maya Chen and HR-only approval for Team Lead's own %s request",
    async (_kind, path, title) => {
      await renderGrid(path, true);

      const headers = Array.from(
        container.querySelectorAll(".requests-table thead th"),
      ).map((header) => header.textContent?.trim());
      expect(headers).not.toContain("TL Approval");
      expect(headers).toContain("HR Approval");
      const requestRow = Array.from(
        container.querySelectorAll<HTMLTableRowElement>(
          ".requests-table tbody tr",
        ),
      ).find((row) => row.textContent?.includes(title));
      const approvalCellIndex =
        path === "/permissions" ? 6 : path === "/leaves" ? 5 : 4;
      expect(
        requestRow?.querySelectorAll("td")[approvalCellIndex]?.textContent,
      ).toBe("Pending");

      const filterButton = container.querySelector<HTMLButtonElement>(
        'button[aria-label="Filter requests"]',
      );
      await act(async () => {
        filterButton?.click();
        await Promise.resolve();
      });
      expect(
        container.querySelector(".request-filter-drawer")?.textContent,
      ).not.toContain("TL Approval");
      await act(async () => {
        filterButton?.click();
        await Promise.resolve();
      });

      await openRequest(title);

      const fields = Array.from(
        container.querySelectorAll<HTMLElement>(
          ".request-detail-summary dt",
        ),
      );
      const employeeNameLabel = fields.find(
        (field) => field.textContent === "Employee Name",
      );
      const reportsToLabel = fields.find(
        (field) => field.textContent === "Reports To",
      );
      expect(employeeNameLabel?.nextElementSibling?.textContent).toBe(
        "Maya Chen",
      );
      const employeeIdLabel = fields.find(
        (field) => field.textContent === "Employee ID",
      );
      expect(employeeIdLabel?.nextElementSibling?.textContent).toBe("ZeAI002");
      expect(reportsToLabel?.nextElementSibling?.textContent).toBe(
        "Gray Williams · ZeAI004",
      );
      expect(
        Array.from(
          container.querySelectorAll(
            ".request-detail-approval__content strong",
          ),
        ).map((stage) => stage.textContent),
      ).toEqual(["Requested", "HR"]);
      expect(
        Array.from(
          container.querySelectorAll(".request-detail-approval"),
        ).map((stage) =>
          stage.classList.contains("is-pending")
            ? "Pending"
            : stage.classList.contains("is-complete")
              ? "Approved"
              : "Other",
        ),
      ).toEqual(["Approved", "Pending"]);
      expect(
        container.querySelector(".request-detail-approvals--tl-own ol"),
      ).not.toBeNull();
      expect(container.textContent).not.toContain("HR approval only");
      expect(container.textContent).not.toContain("TL Approval");

      if (path === "/permissions") {
        await closeDetails();
        const mismatchRow = Array.from(
          container.querySelectorAll<HTMLTableRowElement>(
            ".requests-table tbody tr",
          ),
        ).find((row) => row.textContent?.includes("Permission awaiting HR"));
        expect(mismatchRow?.querySelector("td:nth-child(7)")?.textContent).toBe(
          "Pending",
        );
        await openRequest("Permission awaiting HR");
        expect(
          container.querySelector(".request-details-card__header-actions .request-status")
            ?.textContent,
        ).toBe("Pending");
        expect(
          container.querySelector(
            ".request-detail-approvals li.is-pending .request-detail-approval__content strong",
          )?.textContent,
        ).toBe("HR");

        await closeDetails();
        const approvedRow = Array.from(
          container.querySelectorAll<HTMLTableRowElement>(
            ".requests-table tbody tr",
          ),
        ).find((row) => row.textContent?.includes("Bank visit"));
        expect(approvedRow?.querySelector("td:nth-child(7)")?.textContent).toBe(
          "Approved",
        );
        await openRequest("Bank visit");
        expect(
          container.querySelector(".request-detail-approvals li.is-pending"),
        ).toBeNull();
        expect(
          container.querySelector(".request-detail-approvals li.is-complete"),
        ).not.toBeNull();
        expect(
          container.querySelector(".request-details-card__header-actions .request-status")
            ?.textContent,
        ).toBe("Approved");
        expect(container.textContent).toContain("Approval completed by HR.");

        await closeDetails();
        const rejectedRow = Array.from(
          container.querySelectorAll<HTMLTableRowElement>(
            ".requests-table tbody tr",
          ),
        ).find((row) => row.textContent?.includes("Rejected permission"));
        expect(rejectedRow?.querySelector("td:nth-child(7)")?.textContent).toBe(
          "Rejected",
        );
        await openRequest("Rejected permission");
        expect(
          container.querySelector(".request-details-card__header-actions .request-status")
            ?.textContent,
        ).toBe("Rejected");
        expect(
          container.querySelector(".request-detail-approvals li.is-rejected"),
        ).not.toBeNull();
      }
    },
  );

  it("opens permission details without request cancellation actions", async () => {
    await renderGrid("/permissions");
    await openRequest("Personal appointment");

    expect(container.textContent).toContain("Permission Details");
    expect(container.textContent).toContain("02:00 PM");
    expect(container.textContent).toContain("04:00 PM");
    expect(container.textContent).toContain("Permission Date");
    expect(container.textContent).toContain("Requested Duration");
    expect(container.textContent).not.toContain("LEAVE TYPE");
    expect(
      Array.from(container.querySelectorAll(".request-detail-approval")).map(
        (stage) =>
          stage.classList.contains("is-pending") ? "pending" : "complete",
      ),
    ).toEqual(["complete", "pending"]);
    expect(container.querySelectorAll(".request-detail-approval")).toHaveLength(
      2,
    );
    expect(hasButton("Revoke")).toBe(false);
    expect(container.textContent).not.toContain("Cancel request");

    await closeDetails();
    await openRequest("Bank visit");
    expect(container.textContent).toContain("03 Aug 2026");
    expect(hasButton("Revoke")).toBe(true);
  });

  it("opens WFH details for the selected entry and reflects partial approval", async () => {
    await renderGrid("/wfh");
    await openRequest("Planned Work From Home");

    expect(container.textContent).toContain("WFH Details");
    expect(container.textContent).toContain("WFH Description");
    expect(container.textContent).toContain("09:15 AM");
    expect(container.textContent).toContain("Employee ID");
    expect(container.textContent).toContain("Emergency / Alternative Contact");
    expect(container.textContent).not.toContain("LEAVE TYPE");
    expect(
      Array.from(container.querySelectorAll(".request-detail-approval")).map(
        (stage) =>
          stage.classList.contains("is-pending") ? "pending" : "complete",
      ),
    ).toEqual(["complete", "complete", "pending"]);
    expect(hasButton("Revoke")).toBe(true);

    await closeDetails();
    await openRequest("Home office maintenance");
    expect(container.textContent).toContain("11 Aug 2026");
    expect(hasButton("Revoke")).toBe(false);
  });

  it.each([
    {
      path: "/leaves",
      ownTitle: "Editable leave",
      otherTitle: "Other employee leave",
    },
    {
      path: "/permissions",
      ownTitle: "Personal appointment",
      otherTitle: "Other employee permission",
    },
    {
      path: "/wfh",
      ownTitle: "Home office maintenance",
      otherTitle: "Other employee WFH",
    },
  ])(
    "shows Edit only for the current employee's $path requests",
    async ({ path, ownTitle, otherTitle }) => {
      requestServiceMock.getRequests.mockResolvedValue(editableGridRequests);
      await renderGrid(path);

      const ownEditButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Edit ${ownTitle}"]`,
      );
      expect(ownEditButton).not.toBeNull();
      expect(ownEditButton?.disabled).toBe(false);
      expect(
        container.querySelector(`button[aria-label="Edit ${otherTitle}"]`),
      ).toBeNull();
      expect(
        container.querySelector(`button[aria-label="Delete ${ownTitle}"]`),
      ).not.toBeNull();
      expect(
        container.querySelector(`button[aria-label="Delete ${otherTitle}"]`),
      ).not.toBeNull();

      await act(async () => {
        ownEditButton?.click();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(
        container.querySelector('[data-testid="current-path"]')?.textContent,
      ).toBe(`${path}/request`);
      expect(
        container.querySelector<HTMLInputElement>("#request-title")?.value,
      ).toBe(ownTitle);
    },
  );

  it.each([
    {
      path: "/leaves",
      title: "Editable leave",
      otherTitle: "Other employee leave",
      id: "leave-editable",
    },
    {
      path: "/permissions",
      title: "Personal appointment",
      otherTitle: "Other employee permission",
      id: "permission-pending",
    },
    {
      path: "/wfh",
      title: "Home office maintenance",
      otherTitle: "Other employee WFH",
      id: "wfh-pending",
    },
  ])(
    "deletes only the selected $path request from the grid",
    async ({ path, title, otherTitle, id }) => {
      requestServiceMock.getRequests.mockResolvedValue(editableGridRequests);
      await renderGrid(path);
      const deleteButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Delete ${title}"]`,
      );

      expect(deleteButton).not.toBeNull();
      await act(async () => {
        deleteButton?.click();
        await Promise.resolve();
      });

      expect(requestServiceMock.deleteRequest).toHaveBeenCalledWith(id);
      expect(container.textContent).not.toContain(title);
      expect(container.textContent).toContain(otherTitle);
    },
  );

  it.each([
    { path: "/leaves", title: "Family Function" },
    { path: "/leaves", title: "Medical appointment" },
    { path: "/wfh", title: "Planned Work From Home", status: "Approved" as const },
    { path: "/permissions", title: "Bank visit" },
  ])(
    "disables and fades both actions for an approved $path request",
    async ({ path, title, status }) => {
      if (status) {
        requestServiceMock.getRequests.mockResolvedValue(
          gridRequests.map((request) =>
            request.title === title ? { ...request, status } : request,
          ),
        );
      }
      await renderGrid(path);
      const editButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Edit ${title}"]`,
      );
      const deleteButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Delete ${title}"]`,
      );

      expect(editButton?.disabled).toBe(true);
      expect(deleteButton?.disabled).toBe(true);
    },
  );

  it.each([
    {
      path: "/leaves",
      id: "leave-partial",
      title: "Family Function",
      teamLeadApproval: "Rejected" as const,
      hrApproval: "Pending" as const,
    },
    {
      path: "/leaves",
      id: "leave-partial",
      title: "Family Function",
      teamLeadApproval: "Pending" as const,
      hrApproval: "Rejected" as const,
    },
    {
      path: "/wfh",
      id: "wfh-partial",
      title: "Planned Work From Home",
      teamLeadApproval: "Rejected" as const,
      hrApproval: "Pending" as const,
    },
    {
      path: "/wfh",
      id: "wfh-partial",
      title: "Planned Work From Home",
      teamLeadApproval: "Pending" as const,
      hrApproval: "Rejected" as const,
    },
    {
      path: "/permissions",
      id: "permission-pending",
      title: "Personal appointment",
      teamLeadApproval: "Rejected" as const,
      hrApproval: "Not sent" as const,
    },
  ])(
    "disables both actions after a rejected approval for $path",
    async ({ path, id, title, teamLeadApproval, hrApproval }) => {
      requestServiceMock.getRequests.mockResolvedValue(
        gridRequests.map((request) =>
          request.id === id
            ? {
                ...request,
                status:
                  teamLeadApproval === "Rejected" ||
                  hrApproval === "Rejected"
                    ? "Rejected"
                    : request.status,
                teamLeadApproval,
                hrApproval,
              }
            : request,
        ),
      );
      await renderGrid(path);
      const editButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Edit ${title}"]`,
      );
      const deleteButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="Delete ${title}"]`,
      );

      expect(editButton?.disabled).toBe(true);
      expect(deleteButton?.disabled).toBe(true);
    },
  );

  it.each([
    {
      path: "/leaves",
      id: "leave-partial",
      title: "Family Function",
      confirmHeading: "Confirm Revoke Leave Request",
      revokedHeading: "Leave request revoked",
    },
    {
      path: "/permissions",
      id: "permission-approved",
      title: "Bank visit",
      confirmHeading: "Confirm Revoke Permission Request",
      revokedHeading: "Permission request revoked",
    },
    {
      path: "/wfh",
      id: "wfh-partial",
      title: "Planned Work From Home",
      confirmHeading: "Confirm Revoke WFH Request",
      revokedHeading: "WFH request revoked",
    },
  ])(
    "shows Revoke and runs confirmation + submission flow for Employee $path requests",
    async ({ path, id, title, confirmHeading, revokedHeading }) => {
      requestServiceMock.revokeRequest.mockResolvedValue(undefined);
      await renderGrid(path);
      await openRequest(title);

      expect(hasButton("Revoke")).toBe(true);

      const clickLabel = async (label: string) => {
        const button = Array.from(container.querySelectorAll("button")).find(
          (item) => item.textContent?.trim() === label,
        );
        if (!button) throw new Error(`Missing button: ${label}`);
        await act(async () => {
          button.click();
          await Promise.resolve();
          await Promise.resolve();
        });
      };

      // Clicking Revoke opens confirmation dialog; Cancel returns to details without revoking
      await clickLabel("Revoke");
      expect(container.textContent).toContain(confirmHeading);
      await clickLabel("Cancel");
      expect(requestServiceMock.revokeRequest).not.toHaveBeenCalled();
      expect(container.textContent).not.toContain(confirmHeading);

      // Re-open confirmation and Confirm -> submission popup -> Got it closes back to list
      await clickLabel("Revoke");
      expect(container.textContent).toContain(confirmHeading);
      await clickLabel("Confirm");
      expect(requestServiceMock.revokeRequest).toHaveBeenCalledWith(id);
      expect(container.textContent).toContain(revokedHeading);
      expect(container.textContent).toContain("Status: Revoked");

      await clickLabel("Got it");
      expect(
        container.querySelector('[data-testid="current-path"]')?.textContent,
      ).toBe(path);
    },
  );

  it("shows Revoke for Team Lead own requests ONLY when approved and completes revoke flow", async () => {
    requestServiceMock.getRequests.mockResolvedValue([
      ...gridRequests,
      {
        ...requests[0],
        id: "leave-tl-rejected",
        title: "Rejected TL Leave",
        status: "Rejected",
        teamLeadApproval: "Approved",
        hrApproval: "Rejected",
      },
    ]);
    await renderGrid("/leaves", true);

    // Team Lead partial (HR still Pending) -> Revoke NOT shown
    await openRequest("Family Function");
    expect(hasButton("Revoke")).toBe(false);
    await closeDetails();

    // Team Lead rejected -> Revoke NOT shown
    await openRequest("Rejected TL Leave");
    expect(hasButton("Revoke")).toBe(false);
    await closeDetails();

    // Team Lead approved (HR Approved) -> Revoke IS shown & completes confirm -> submitted -> Got it
    await openRequest("Medical appointment");
    expect(hasButton("Revoke")).toBe(true);

    const clickLabel = async (label: string) => {
      const button = Array.from(container.querySelectorAll("button")).find(
        (item) => item.textContent?.trim() === label,
      );
      if (!button) throw new Error(`Missing button: ${label}`);
      await act(async () => {
        button.click();
        await Promise.resolve();
        await Promise.resolve();
      });
    };

    await clickLabel("Revoke");
    expect(container.textContent).toContain("Confirm Revoke Leave Request");
    await clickLabel("Confirm");
    expect(requestServiceMock.revokeRequest).toHaveBeenCalledWith(
      "leave-approved",
    );
    expect(container.textContent).toContain("Leave request revoked");
    expect(container.textContent).toContain("Status: Revoked");
    await clickLabel("Got it");
    expect(
      container.querySelector('[data-testid="current-path"]')?.textContent,
    ).toBe("/leaves");
  });
});
