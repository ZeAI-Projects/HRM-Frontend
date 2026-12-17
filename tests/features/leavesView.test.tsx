// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { requestService } from "@/features/requests/services/requestService";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type { EmployeeRequest } from "@/features/requests/types/request.types";

describe("leaves screen KPI layout and leave type column", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  async function renderRequestsPage(kind: "leave" | "permission") {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <RequestsPage kind={kind} />
        </MemoryRouter>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it("matches the permissions KPI card structure and sizing with leave content", async () => {
    vi.spyOn(requestService, "getRequests").mockResolvedValue([]);

    await renderRequestsPage("permission");
    const permissionCards = container.querySelectorAll(
      ".request-summary-grid.permission-summary-grid .permission-summary-card",
    );
    expect(permissionCards).toHaveLength(2);

    await renderRequestsPage("leave");
    const leaveGrid = container.querySelector(
      ".request-summary-grid.permission-summary-grid",
    );
    expect(leaveGrid).not.toBeNull();

    const leaveCards = Array.from(
      leaveGrid?.querySelectorAll(".permission-summary-card") ?? [],
    );
    expect(leaveCards).toHaveLength(2);

    expect(leaveCards[0].querySelector(".request-summary-card__icon")).not.toBeNull();
    expect(leaveCards[0].querySelector(".permission-summary-card__body h2")?.textContent).toBe(
      "Casual Leave",
    );
    expect(leaveCards[0].querySelector(".permission-summary-card__body p")?.textContent).toBe(
      "2026 leave entitlement",
    );
    expect(leaveCards[0].querySelector(":scope > strong")?.textContent).toBe(
      "3days available",
    );
    expect(
      Array.from(
        leaveCards[0].querySelectorAll(".permission-summary-card__meta span"),
      ).map((span) => span.textContent),
    ).toEqual(["5 days total / 2 used", "2 of 5 days used"]);

    expect(leaveCards[1].classList.contains("permission-summary-card--used")).toBe(
      true,
    );
    expect(leaveCards[1].classList.contains("permission-summary-card--sick")).toBe(
      true,
    );
    expect(leaveCards[1].querySelector(".permission-summary-card__body h2")?.textContent).toBe(
      "Sick Leave",
    );
    expect(leaveCards[1].querySelector(":scope > strong")?.textContent).toBe(
      "2days available",
    );
    expect(
      Array.from(
        leaveCards[1].querySelectorAll(".permission-summary-card__meta span"),
      ).map((span) => span.textContent),
    ).toEqual(["3 days total / 1 used", "1 of 3 days used"]);
  });

  it("never displays LOP in the leave type column", async () => {
    vi.spyOn(requestService, "getRequests").mockResolvedValue(
      API_ENDPOINTS.requests.getAll.mockResponse(),
    );

    await renderRequestsPage("leave");

    const nextPageButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Next page"]',
    );
    expect(nextPageButton).not.toBeNull();
    act(() => {
      nextPageButton?.click();
    });

    const leaveTypeCells = Array.from(
      container.querySelectorAll(".requests-table tbody tr"),
    ).map((row) => row.querySelectorAll("td")[2]?.textContent?.trim() ?? "");

    expect(leaveTypeCells.length).toBeGreaterThan(0);
    expect(leaveTypeCells).not.toContain("LOP");
    expect(container.querySelector(".lop-status")).toBeNull();
  });

  it("keeps the employee leave filter open when selecting a calendar date", async () => {
    vi.spyOn(requestService, "getRequests").mockResolvedValue([]);
    await renderRequestsPage("leave");

    act(() => {
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Filter requests"]')
        ?.click();
    });
    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Open leave from date calendar"]',
        )
        ?.click();
    });

    const dateButton = document.querySelector<HTMLButtonElement>(
      ".date-picker-calendar__day:not(:disabled)",
    );
    expect(dateButton).not.toBeNull();

    act(() => {
      dateButton?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      dateButton?.click();
    });

    expect(
      container.querySelector(".request-filter-drawer"),
    ).not.toBeNull();
    const startDateInput = container.querySelector<HTMLInputElement>(
      'input[aria-label="Leave from date"]',
    );
    const endDateInput = container.querySelector<HTMLInputElement>(
      'input[aria-label="Leave to date"]',
    );
    expect(endDateInput?.min).toBe(startDateInput?.value);
    expect(
      container.querySelector(".date-filter-input__display")?.textContent,
    ).not.toBe("dd-mm-yyyy");

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Open leave to date calendar"]',
        )
        ?.click();
    });
    const endDateButton = document.querySelector<HTMLButtonElement>(
      ".date-picker-calendar__day:not(:disabled)",
    );
    expect(endDateButton).not.toBeNull();
    act(() => {
      endDateButton?.dispatchEvent(
        new MouseEvent("mousedown", { bubbles: true }),
      );
      endDateButton?.click();
    });
    expect(startDateInput?.max).toBe(endDateInput?.value);
  });

  it("suppresses legacy LOP leaveType values in the leave type column", async () => {
    vi.spyOn(requestService, "getRequests").mockResolvedValue([
      {
        id: "leave-legacy-lop",
        kind: "leave",
        title: "Unpaid Leave",
        description: "Extended leave",
        projectName: "Project Phoenix",
        startDate: "2026-12-21",
        endDate: "2026-12-22",
        contactNumber: "+91 98765 43210",
        leaveType: "LOP",
        employeeName: "John Doe",
        employeeId: "ZeAI001",
        managerName: "Maya Chen",
        managerId: "ZeAI002",
        requestedOn: "2026-12-10",
        status: "Pending",
        teamLeadApproval: "Approved",
        hrApproval: "Pending",
      },
    ]);

    await renderRequestsPage("leave");

    const leaveTypeCell = container
      .querySelector(".requests-table tbody tr")
      ?.querySelectorAll("td")[2]
      ?.textContent?.trim();

    expect(leaveTypeCell).toBe("—");
    expect(
      container.querySelector(".requests-table__lop-dot--active"),
    ).not.toBeNull();
  });

  it("filters by LOP and Non-LOP, combines filters, and clears the LOP filter", async () => {
    const leaveRequests: EmployeeRequest[] = [
      {
        id: "lop-filter-record",
        kind: "leave",
        title: "LOP record",
        description: "Loss of pay request",
        projectName: "Project Phoenix",
        startDate: "2026-12-21",
        endDate: "2026-12-21",
        contactNumber: "+91 98765 43210",
        leaveType: "LOP",
        leaveDuration: "full",
        employeeName: "John Doe",
        employeeId: "ZeAI001",
        managerName: "Maya Chen",
        managerId: "ZeAI002",
        requestedOn: "2026-12-10",
        status: "Approved",
        teamLeadApproval: "Approved",
        hrApproval: "Approved",
      },
      {
        id: "non-lop-filter-record",
        kind: "leave",
        title: "Regular leave record",
        description: "Paid leave request",
        projectName: "Project Phoenix",
        startDate: "2026-12-22",
        endDate: "2026-12-22",
        contactNumber: "+91 98765 43210",
        leaveType: "Casual",
        leaveDuration: "full",
        employeeName: "John Doe",
        employeeId: "ZeAI001",
        managerName: "Maya Chen",
        managerId: "ZeAI002",
        requestedOn: "2026-12-10",
        status: "Pending",
        teamLeadApproval: "Pending",
        hrApproval: "Pending",
      },
    ];
    vi.spyOn(requestService, "getRequests").mockResolvedValue(leaveRequests);

    await renderRequestsPage("leave");

    const openFilters = () =>
      act(() => {
        container
          .querySelector<HTMLButtonElement>(
            'button[aria-label="Filter requests"]',
          )
          ?.click();
      });
    const selectValue = (select: HTMLSelectElement, value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(select, value);
      select.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const findSelect = (labelText: string) => {
      const label = Array.from(
        container.querySelectorAll(".request-filter-drawer label"),
      ).find(
        (item) => item.querySelector("span")?.textContent === labelText,
      );
      return label?.querySelector<HTMLSelectElement>("select");
    };
    const clickFilterButton = (text: string) =>
      act(() => {
        Array.from(
          container.querySelectorAll<HTMLButtonElement>(
            ".request-filter-drawer button",
          ),
        )
          .find((button) => button.textContent?.trim() === text)
          ?.click();
      });

    openFilters();
    expect(
      Array.from(findSelect("TL Approval")?.options ?? []).map(
        (option) => option.value,
      ),
    ).toEqual(["all", "Pending", "Approved", "Rejected"]);
    const lopSelect = findSelect("LOP");
    expect(lopSelect).not.toBeNull();
    expect(
      Array.from(lopSelect?.options ?? [])
        .filter((option) => !option.disabled && !option.hidden)
        .map((option) => option.textContent?.trim()),
    ).toEqual(["LOP", "Non-LOP"]);

    await act(async () => {
      selectValue(lopSelect!, "LOP");
      selectValue(findSelect("TL Approval")!, "Approved");
      await Promise.resolve();
    });
    clickFilterButton("Apply");
    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      1,
    );
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "LOP record",
    );

    openFilters();
    clickFilterButton("Clear");
    expect(findSelect("LOP")?.value).toBe("");
    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      2,
    );

    await act(async () => {
      selectValue(findSelect("LOP")!, "Non-LOP");
      await Promise.resolve();
    });
    clickFilterButton("Apply");
    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      1,
    );
    expect(container.querySelector("tbody tr")?.textContent).toContain(
      "Regular leave record",
    );
  });
});
