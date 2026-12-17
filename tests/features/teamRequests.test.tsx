// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import type { EmployeeRequest } from "@/features/requests/types/request.types";
import { TeamRequestsPage } from "@/features/teamLead/pages/TeamRequestsPage";
import { teamRequestService } from "@/features/teamLead/services/teamRequestService";

const leaveRequests: EmployeeRequest[] = [
  {
    id: "team-leave-pending",
    kind: "leave",
    title: "Family visit",
    description: "Travel to visit family",
    projectName: "ZeKA HRM",
    startDate: "2026-07-20",
    endDate: "2026-07-21",
    contactNumber: "+91 98765 43210",
    leaveType: "Casual",
    leaveDuration: "full",
    employeeName: "Arjun Nair",
    employeeId: "ZeAI005",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-07-18",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  {
    id: "team-leave-approved",
    kind: "leave",
    title: "Medical recovery",
    description: "Time to recover",
    projectName: "ZeKA HRM",
    startDate: "2026-08-02",
    endDate: "2026-08-02",
    contactNumber: "+91 98765 43211",
    leaveType: "Sick",
    leaveDuration: "full",
    employeeName: "Sneha Kulkarni",
    employeeId: "ZeAI006",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-07-30",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
];

const wfhRequest: EmployeeRequest = {
  id: "team-wfh-pending",
  kind: "wfh",
  title: "Planned Work From Home",
  description: "Reason for working from home",
  projectName: "ZeKA HRM",
  startDate: "2026-07-20",
  endDate: "2026-07-20",
  contactNumber: "+91 98765 43210",
  employeeName: "Arjun Nair",
  employeeId: "ZeAI005",
  managerName: "Maya Chen",
  managerId: "ZeAI002",
  requestedOn: "2026-07-18",
  status: "Pending",
  teamLeadApproval: "Pending",
  hrApproval: "Not sent",
  consumedWfhDays: 2,
};

const permissionRequests: EmployeeRequest[] = [
  {
    ...leaveRequests[0],
    id: "team-permission-pending",
    kind: "permission",
    title: "Doctor appointment",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    hours: 1.5,
    startTime: "10:00",
    endTime: "11:30",
  },
  {
    ...leaveRequests[1],
    id: "team-permission-approved",
    kind: "permission",
    title: "Bank visit",
    startDate: "2026-08-02",
    endDate: "2026-08-02",
    hours: 1,
    startTime: "13:00",
    endTime: "14:00",
  },
];

describe("team request screens", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  it("filters team leave requests by leave type", async () => {
    vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue(
      leaveRequests,
    );

    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamRequestsPage kind="leave" />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });

    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      2,
    );
    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Filter requests"]',
        )
        ?.click();
    });

    const leaveTypeLabel = Array.from(
      container.querySelectorAll(".request-filter-drawer label"),
    ).find(
      (label) => label.querySelector("span")?.textContent === "Leave Type",
    );
    const leaveTypeSelect =
      leaveTypeLabel?.querySelector<HTMLSelectElement>("select");
    expect(leaveTypeSelect).not.toBeNull();

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(leaveTypeSelect, "Casual");
      leaveTypeSelect?.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });

    const applyButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".request-filter-drawer button",
      ),
    ).find((button) => button.textContent?.trim() === "Apply Filter");
    act(() => applyButton?.click());

    const rows = container.querySelectorAll(".requests-table tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain("Family visit");
  });

  it.each([
    { kind: "leave" as const, requests: leaveRequests },
    { kind: "wfh" as const, requests: [wfhRequest] },
    { kind: "permission" as const, requests: permissionRequests },
  ])(
    "omits Not sent from the Team Lead $kind approval filter",
    async ({ kind, requests }) => {
      vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue(
        requests,
      );

      await act(async () => {
        root.render(
          <MemoryRouter>
            <TeamRequestsPage kind={kind} />
          </MemoryRouter>,
        );
        await Promise.resolve();
      });

      act(() => {
        container
          .querySelector<HTMLButtonElement>(
            'button[aria-label="Filter requests"]',
          )
          ?.click();
      });

      const getSelectForLabel = (labelText: string) => {
        const label = Array.from(
          container.querySelectorAll(".request-filter-drawer label"),
        ).find(
          (item) => item.querySelector("span")?.textContent === labelText,
        );
        return label?.querySelector<HTMLSelectElement>("select");
      };

      expect(
        Array.from(getSelectForLabel("TL Approval")?.options ?? []).map(
          (option) => option.value,
        ),
      ).toEqual(["all", "Pending", "Approved", "Rejected"]);
      if (kind !== "permission") {
        expect(
          Array.from(getSelectForLabel("HR Approval")?.options ?? []).map(
            (option) => option.value,
          ),
        ).toContain("Not sent");
      }
    },
  );

  it("updates the team leave status after a TL decision", async () => {
    vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue([
      leaveRequests[0],
    ]);
    vi.spyOn(teamRequestService, "updateTeamLeadApproval").mockResolvedValue({
      ...leaveRequests[0],
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
    });

    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamRequestsPage kind="leave" />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });

    await act(async () => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Approve Family visit"]',
        )
        ?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(teamRequestService.updateTeamLeadApproval).toHaveBeenCalledWith(
      "team-leave-pending",
      "Approved",
    );
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "Approved",
    );
  });

  it("filters team permissions by TL approval and shows approval actions", async () => {
    vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue(
      permissionRequests,
    );

    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamRequestsPage kind="permission" />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Filter requests"]',
        )
        ?.click();
    });
    const filterLabels = Array.from(
      container.querySelectorAll(".request-filter-drawer label"),
    ).map((label) => label.querySelector("span")?.textContent);
    expect(filterLabels).toEqual(["Start Date", "End Date", "TL Approval"]);
    expect(
      container.querySelector(".request-filter-drawer button[aria-label]"),
    ).not.toBeNull();

    const approvalLabel = Array.from(
      container.querySelectorAll(".request-filter-drawer label"),
    ).find(
      (label) => label.querySelector("span")?.textContent === "TL Approval",
    );
    const approvalSelect =
      approvalLabel?.querySelector<HTMLSelectElement>("select");

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(approvalSelect, "Approved");
      approvalSelect?.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });
    act(() => {
      Array.from(
        container.querySelectorAll<HTMLButtonElement>(
          ".request-filter-drawer button",
        ),
      )
        .find((button) => button.textContent?.trim() === "Apply Filter")
        ?.click();
    });

    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      1,
    );
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "Bank visit",
    );
    expect(
      container.querySelector('button[aria-label^="Approve "]'),
    ).not.toBeNull();
  });

  it("filters team WFH requests by HR approval", async () => {
    vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue([
      wfhRequest,
      {
        ...wfhRequest,
        id: "team-wfh-approved",
        title: "Approved WFH",
        status: "Approved",
        teamLeadApproval: "Approved",
        hrApproval: "Approved",
      },
    ]);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamRequestsPage kind="wfh" />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });
    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Filter requests"]',
        )
        ?.click();
    });

    const approvalLabel = Array.from(
      container.querySelectorAll(".request-filter-drawer label"),
    ).find(
      (label) => label.querySelector("span")?.textContent === "HR Approval",
    );
    const approvalSelect =
      approvalLabel?.querySelector<HTMLSelectElement>("select");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(approvalSelect, "Approved");
      approvalSelect?.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });
    act(() => {
      Array.from(
        container.querySelectorAll<HTMLButtonElement>(
          ".request-filter-drawer button",
        ),
      )
        .find((button) => button.textContent?.trim() === "Apply Filter")
        ?.click();
    });

    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      1,
    );
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "Approved WFH",
    );
  });

  it("shows WFH details and submits the TL approval decision", async () => {
    vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue([
      wfhRequest,
    ]);
    vi.spyOn(teamRequestService, "updateTeamLeadApproval").mockResolvedValue({
      ...wfhRequest,
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
    });

    await act(async () => {
      root.render(
        <MemoryRouter
          initialEntries={[
            {
              pathname: "/wfh/team-wfh-pending",
              state: { teamRequest: true },
            },
          ]}
        >
          <Routes>
            <Route
              path="/wfh/:requestId"
              element={<RequestDetailsPage kind="wfh" isTeamLead />}
            />
          </Routes>
        </MemoryRouter>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Arjun Nair");
    expect(container.textContent).toContain("ZeAI005");
    expect(container.textContent).toContain("Consumed WFH");
    expect(container.textContent).toContain("2 days");
    expect(container.textContent).toContain("Reason for working from home");

    await act(async () => {
      Array.from(container.querySelectorAll("button"))
        .find((button) => button.textContent?.trim() === "Approve")
        ?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(teamRequestService.updateTeamLeadApproval).toHaveBeenCalledWith(
      "team-wfh-pending",
      "Approved",
    );
    expect(container.querySelector(".request-status")?.textContent).toBe(
      "Approved",
    );
  });

  it.each([
    { decision: "Approved" as const, label: "Approve" },
    { decision: "Rejected" as const, label: "Reject" },
  ])(
    "opens team permission details and submits the TL $decision decision",
    async ({ decision, label }) => {
      vi.spyOn(teamRequestService, "getTeamRequests").mockResolvedValue(
        permissionRequests,
      );
      vi.spyOn(teamRequestService, "updateTeamLeadApproval").mockResolvedValue({
        ...permissionRequests[0],
        status: decision,
        teamLeadApproval: decision,
        hrApproval: "Not sent",
      });

      await act(async () => {
        root.render(
          <MemoryRouter initialEntries={["/permissions"]}>
            <Routes>
              <Route
                path="/permissions"
                element={<TeamRequestsPage kind="permission" />}
              />
              <Route
                path="/permissions/:requestId"
                element={
                  <RequestDetailsPage kind="permission" isTeamLead />
                }
              />
            </Routes>
          </MemoryRouter>,
        );
        await Promise.resolve();
      });

      await act(async () => {
        container
          .querySelector<HTMLTableRowElement>(
            '[aria-label="View Doctor appointment details"]',
          )
          ?.click();
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(container.querySelector('[role="dialog"]')).not.toBeNull();
      expect(container.textContent).toContain("Doctor appointment");
      expect(
        Array.from(container.querySelectorAll("button")).some(
          (button) => button.textContent?.trim() === "Approve",
        ),
      ).toBe(true);
      expect(
        Array.from(container.querySelectorAll("button")).some(
          (button) => button.textContent?.trim() === "Reject",
        ),
      ).toBe(true);

      await act(async () => {
        Array.from(container.querySelectorAll("button"))
          .find((button) => button.textContent?.trim() === label)
          ?.click();
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(teamRequestService.updateTeamLeadApproval).toHaveBeenCalledWith(
        "team-permission-pending",
        decision,
      );
      expect(container.querySelector(".request-status")?.textContent).toBe(
        decision,
      );
    },
  );
});
