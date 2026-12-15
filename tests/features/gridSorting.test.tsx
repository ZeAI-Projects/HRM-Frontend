// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestServiceMock = vi.hoisted(() => ({
  getRequests: vi.fn(),
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";

function makeRequest(
  id: string,
  kind: RequestKind,
  title: string,
  startDate: string,
  startTime: string,
  hours: number,
  teamLeadApproval: ApprovalState,
  hrApproval: ApprovalState,
): EmployeeRequest {
  return {
    id,
    kind,
    title,
    description: `${title} description`,
    projectName: "Project Phoenix",
    startDate,
    endDate: startDate,
    contactNumber: "+1 555 123 4567",
    ...(kind === "leave"
      ? { leaveType: "Casual", leaveDuration: "full" as const }
      : {}),
    ...(kind === "permission" ? { hours, startTime, endTime: "16:00" } : {}),
    employeeName: "Alex Morgan",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-01-01",
    status: "Pending",
    teamLeadApproval,
    hrApproval,
  };
}

const REQUESTS: EmployeeRequest[] = [
  makeRequest("leave-z", "leave", "Zulu", "2026-10-10", "14:00", 10, "Rejected", "Approved"),
  makeRequest("leave-a", "leave", "alpha", "2026-02-01", "09:30 AM", 1, "Not sent", "Not sent"),
  makeRequest("leave-m", "leave", "Mike", "2026-06-05", "10:00", 2, "Pending", "Rejected"),
  makeRequest("permission-z", "permission", "Zulu", "2026-10-10", "14:00", 10, "Rejected", "Approved"),
  makeRequest("permission-a", "permission", "alpha", "2026-02-01", "09:30 AM", 1, "Not sent", "Not sent"),
  makeRequest("permission-m", "permission", "Mike", "2026-06-05", "10:00", 2, "Pending", "Rejected"),
  makeRequest("wfh-z", "wfh", "Zulu", "2026-10-10", "14:00", 10, "Rejected", "Approved"),
  makeRequest("wfh-a", "wfh", "alpha", "2026-02-01", "09:30 AM", 1, "Not sent", "Not sent"),
  makeRequest("wfh-m", "wfh", "Mike", "2026-06-05", "10:00", 2, "Pending", "Rejected"),
];

const REQUEST_GRID_HEADERS: Array<{
  kind: RequestKind;
  headers: string[];
}> = [
  {
    kind: "leave",
    headers: [
      "Leave Title",
      "Description",
      "Leave Type",
      "Leave From",
      "Leave To",
      "TL Approval",
      "HR Approval",
      "Action",
    ],
  },
  {
    kind: "permission",
    headers: [
      "Request Title",
      "Description",
      "Date",
      "Time From",
      "Time To",
      "Duration",
      "TL Approval",
      "Action",
    ],
  },
  {
    kind: "wfh",
    headers: [
      "WFH Title",
      "Description",
      "Start Date",
      "End Date",
      "TL Approval",
      "HR Approval",
      "Action",
    ],
  },
];

describe("sortable request and performance grids", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    requestServiceMock.getRequests.mockResolvedValue(REQUESTS);
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.clearAllMocks();
  });

  async function renderRequests(kind: RequestKind) {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <RequestsPage kind={kind} />
        </MemoryRouter>,
      );
      await Promise.resolve();
    });
  }

  function renderPerformance() {
    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="performance" />
        </MemoryRouter>,
      );
    });
  }

  function renderAppraisals() {
    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="appraisals" />
        </MemoryRouter>,
      );
    });
  }

  function clickSort(label: string) {
    const button = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".sortable-table-header__button",
      ),
    ).find((item) => item.textContent?.trim() === label);
    if (!button) throw new Error(`Missing sortable header: ${label}.`);
    act(() => button.click());
  }

  function sortedHeader(label: string): HTMLTableCellElement {
    const button = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".sortable-table-header__button",
      ),
    ).find((item) => item.textContent?.trim() === label);
    if (!button) throw new Error(`Missing sortable header: ${label}.`);
    return button.closest("th")!;
  }

  function requestTitles(): string[] {
    return Array.from(
      container.querySelectorAll(".requests-table tbody tr"),
    ).map((row) => row.querySelector("td")?.textContent?.trim() ?? "");
  }

  function columnText(table: string, index: number): string[] {
    return Array.from(
      container.querySelectorAll(`${table} tbody tr`),
    ).map((row) => row.querySelectorAll("td")[index]?.textContent?.trim() ?? "");
  }

  it.each(REQUEST_GRID_HEADERS)(
    "matches the $kind SVG headers and only makes data columns sortable",
    async ({ kind, headers }) => {
      await renderRequests(kind);

      expect(
        Array.from(container.querySelectorAll(".requests-table thead th")).map(
          (header) =>
            header.querySelector("button")?.textContent?.trim() ??
            header.textContent?.trim(),
        ),
      ).toEqual(headers);
      expect(
        container.querySelectorAll(
          ".requests-table thead .sortable-table-header__button",
        ),
      ).toHaveLength(headers.length - 1);
    },
  );

  it("cycles text sorting and restores the original request order", async () => {
    await renderRequests("leave");
    expect(requestTitles()).toEqual(["Zulu", "alpha", "Mike"]);

    clickSort("Leave Title");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);
    expect(sortedHeader("Leave Title").getAttribute("aria-sort")).toBe(
      "ascending",
    );

    clickSort("Leave Title");
    expect(requestTitles()).toEqual(["Zulu", "Mike", "alpha"]);
    expect(sortedHeader("Leave Title").getAttribute("aria-sort")).toBe(
      "descending",
    );

    clickSort("Leave Title");
    expect(requestTitles()).toEqual(["Zulu", "alpha", "Mike"]);
    expect(sortedHeader("Leave Title").getAttribute("aria-sort")).toBe("none");
  });

  it("sorts permission dates, times, durations, and statuses by their values", async () => {
    await renderRequests("permission");
    expect(columnText(".requests-table", 3)).toEqual([
      "02:00 PM",
      "09:30 AM",
      "10:00 AM",
    ]);
    expect(columnText(".requests-table", 4)).toEqual([
      "04:00 PM",
      "04:00 PM",
      "04:00 PM",
    ]);

    clickSort("Date");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);

    clickSort("Time From");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);

    clickSort("Duration");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);

    clickSort("TL Approval");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);
  });

  it("keeps WFH dates and approval sorting module-specific", async () => {
    await renderRequests("wfh");

    clickSort("Start Date");
    expect(requestTitles()).toEqual(["alpha", "Mike", "Zulu"]);

    clickSort("HR Approval");
    expect(requestTitles()).toEqual(["alpha", "Zulu", "Mike"]);
  });

  it("resets request pagination to the first page when a sort is applied", async () => {
    requestServiceMock.getRequests.mockResolvedValue(
      Array.from({ length: 12 }, (_, index) =>
        makeRequest(
          `leave-${index}`,
          "leave",
          `Request ${index}`,
          `2026-01-${String(index + 1).padStart(2, "0")}`,
          "09:00",
          1,
          "Pending",
          "Not sent",
        ),
      ),
    );
    await renderRequests("leave");
    act(() => {
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Next page"]')
        ?.click();
    });
    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      2,
    );

    clickSort("Leave Title");
    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      10,
    );
    expect(container.querySelector(".requests-pagination")?.textContent).toContain(
      "Showing 1–10 of 12 requests",
    );
  });

  it("matches the Performance SVG headers and sorts months, numbers, and statuses", () => {
    renderPerformance();
    expect(
      Array.from(container.querySelectorAll(".performance-table thead th")).map(
        (header) =>
          header.querySelector("button")?.textContent?.trim() ??
          header.textContent?.trim(),
      ),
    ).toEqual([
      "Month",
      "Attendance",
      "PACE-20 Score",
      "PACE-20 Percentage",
      "TL Feedback",
      "HR Feedback",
      "Action",
    ]);
    expect(
      container.querySelectorAll(
        ".performance-table thead .sortable-table-header__button",
      ),
    ).toHaveLength(6);

    clickSort("Month");
    expect(columnText(".performance-table", 0)[0]).toBe("February 2026");

    clickSort("PACE-20 Score");
    const scores = columnText(".performance-table", 2).map(Number);
    expect(scores).toEqual([...scores].sort((left, right) => left - right));

    clickSort("TL Feedback");
    expect(columnText(".performance-table", 4)[0]).toBe("Pending");

    clickSort("HR Feedback");
    expect(columnText(".performance-table", 5)[0]).toBe("Not sent");
  });

  it("sorts the four Appraisals columns in both directions", () => {
    renderAppraisals();

    expect(
      Array.from(container.querySelectorAll(".appraisal-table thead th")).map(
        (header) =>
          header.querySelector("button")?.textContent?.trim() ??
          header.textContent?.trim(),
      ),
    ).toEqual([
      "Appraisal Type",
      "Appraisal",
      "Appraised By",
      "Created At",
      "Action",
    ]);
    expect(
      container.querySelectorAll(
        ".appraisal-table thead .sortable-table-header__button",
      ),
    ).toHaveLength(4);

    clickSort("Appraisal Type");
    expect(columnText(".appraisal-table", 0)[0]).toBe("Promotion");
    expect(sortedHeader("Appraisal Type").getAttribute("aria-sort")).toBe(
      "ascending",
    );

    clickSort("Appraisal Type");
    expect(columnText(".appraisal-table", 0)[0]).toBe("Salary Revision");
    expect(sortedHeader("Appraisal Type").getAttribute("aria-sort")).toBe(
      "descending",
    );

    clickSort("Created At");
    expect(columnText(".appraisal-table", 3)[0]).toBe("05 Jan 2026");
    clickSort("Created At");
    expect(columnText(".appraisal-table", 3)[0]).toBe("15 Dec 2026");

    clickSort("Appraised By");
    expect(sortedHeader("Appraised By").getAttribute("aria-sort")).toBe(
      "ascending",
    );
  });
});
