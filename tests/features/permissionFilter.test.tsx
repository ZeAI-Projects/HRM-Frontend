// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { requestService } from "@/features/requests/services/requestService";
import type { EmployeeRequest } from "@/features/requests/types/request.types";

const PERMISSION_REQUESTS: EmployeeRequest[] = [
  {
    id: "perm-pending",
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
    id: "perm-approved",
    kind: "permission",
    title: "Bank visit",
    description: "Account update",
    projectName: "HR Operations",
    startDate: "2026-11-04",
    endDate: "2026-11-04",
    contactNumber: "+91 98765 43211",
    hours: 2,
    startTime: "14:00",
    endTime: "16:00",
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    managerName: "Maya Chen",
    managerId: "ZeAI002",
    requestedOn: "2026-11-01",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Not sent",
  },
];

describe("permissions filter drawer", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    vi.spyOn(requestService, "getRequests").mockResolvedValue(
      PERMISSION_REQUESTS,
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

  it("includes TL Approval in the permissions filter and filters rows", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <RequestsPage kind="permission" />
        </MemoryRouter>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelectorAll(".requests-table tbody tr")).toHaveLength(
      2,
    );

    act(() => {
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Filter requests"]')
        ?.click();
    });

    const drawer = container.querySelector(".request-filter-drawer");
    expect(drawer).not.toBeNull();
    const labels = Array.from(drawer?.querySelectorAll("label") ?? []);
    const tlLabel = labels.find(
      (label) => label.querySelector("span")?.textContent === "TL Approval",
    );
    expect(tlLabel).toBeDefined();

    const tlSelect = tlLabel?.querySelector<HTMLSelectElement>("select");
    expect(tlSelect).not.toBeNull();
    expect(
      Array.from(tlSelect?.options ?? []).map((option) => option.value),
    ).toEqual(["all", "Pending", "Approved", "Rejected"]);

    await act(async () => {
      if (tlSelect) {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLSelectElement.prototype,
          "value",
        )?.set;
        setter?.call(tlSelect, "Approved");
        tlSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await Promise.resolve();
    });

    const applyButton = Array.from(
      drawer?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((button) => button.textContent?.trim() === "Apply");
    expect(applyButton).toBeDefined();

    act(() => {
      applyButton?.click();
    });

    const rows = Array.from(
      container.querySelectorAll(".requests-table tbody tr"),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain("Bank visit");
  });
});
