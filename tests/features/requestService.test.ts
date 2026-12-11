// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const apiClientMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("@/services/api/client", () => ({
  apiClient: apiClientMock,
}));

import {
  DELETED_REQUEST_IDS_STORAGE_KEY,
  requestService,
} from "@/features/requests/services/requestService";
import { EMPLOYEE_REQUESTS_STORAGE_KEY } from "@/services/api/endpoints";
import type { EmployeeRequest } from "@/features/requests/types/request.types";

const ownRequest: EmployeeRequest = {
  id: "own-request",
  kind: "leave",
  title: "Current leave title",
  description: "Current description",
  projectName: "Project Phoenix",
  startDate: "2026-12-15",
  endDate: "2026-12-15",
  contactNumber: "+91 98765 43210",
  leaveType: "Casual",
  leaveDuration: "full",
  employeeName: "John Doe",
  employeeId: "ZeAI001",
  managerName: "Maya Chen",
  managerId: "ZeAI002",
  requestedOn: "2026-12-01",
  status: "Pending",
  teamLeadApproval: "Pending",
  hrApproval: "Not sent",
};

const otherRequest: EmployeeRequest = {
  ...ownRequest,
  id: "other-request",
  title: "Other employee leave",
  employeeName: "Avery Smith",
  employeeId: "ZeAI999",
};

describe("request service editing", () => {
  beforeEach(() => {
    window.localStorage.clear();
    apiClientMock.get.mockReset().mockResolvedValue({
      data: [ownRequest, otherRequest],
    });
    apiClientMock.post.mockReset();
    apiClientMock.delete.mockReset();
  });

  it("persists owned request edits while preserving workflow and employee data", async () => {
    const updated = await requestService.updateRequest("own-request", {
      kind: "leave",
      title: "Updated leave title",
      description: ownRequest.description,
      projectName: ownRequest.projectName,
      startDate: ownRequest.startDate,
      endDate: ownRequest.endDate,
      contactNumber: ownRequest.contactNumber,
      leaveType: ownRequest.leaveType,
      leaveDuration: ownRequest.leaveDuration,
    });

    expect(updated).toMatchObject({
      id: "own-request",
      title: "Updated leave title",
      employeeId: "ZeAI001",
      status: "Pending",
      teamLeadApproval: "Pending",
      hrApproval: "Not sent",
    });
    expect(
      JSON.parse(
        window.localStorage.getItem(EMPLOYEE_REQUESTS_STORAGE_KEY) ?? "[]",
      ),
    ).toEqual([
      expect.objectContaining({
        id: "own-request",
        title: "Updated leave title",
      }),
      otherRequest,
    ]);
    expect(await requestService.getRequests()).toEqual([updated, otherRequest]);
  });

  it("omits requests with unsupported statuses without converting them", async () => {
    apiClientMock.get.mockResolvedValue({
      data: [ownRequest, { ...ownRequest, status: "Cancelled" }],
    });

    expect(await requestService.getRequests()).toEqual([ownRequest]);
  });

  it("rejects edits to another employee's request without changing stored data", async () => {
    await expect(
      requestService.updateRequest("other-request", {
        kind: "leave",
        title: "Unauthorized edit",
        description: otherRequest.description,
        projectName: otherRequest.projectName,
        startDate: otherRequest.startDate,
        endDate: otherRequest.endDate,
        contactNumber: otherRequest.contactNumber,
        leaveType: otherRequest.leaveType,
        leaveDuration: otherRequest.leaveDuration,
      }),
    ).rejects.toThrow("You can only edit your own requests.");
    expect(
      window.localStorage.getItem(EMPLOYEE_REQUESTS_STORAGE_KEY),
    ).toBeNull();
  });

  it("reports when browser storage cannot save request changes", async () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("Storage unavailable.");
      });

    try {
      await expect(
        requestService.updateRequest("own-request", {
          kind: "leave",
          title: "Updated leave title",
          description: ownRequest.description,
          projectName: ownRequest.projectName,
          startDate: ownRequest.startDate,
          endDate: ownRequest.endDate,
          contactNumber: ownRequest.contactNumber,
          leaveType: ownRequest.leaveType,
          leaveDuration: ownRequest.leaveDuration,
        }),
      ).rejects.toThrow("Could not save request changes in browser storage.");
    } finally {
      setItem.mockRestore();
    }
  });

  it("hides deleted requests from subsequent grids without sending an API request", async () => {
    await requestService.deleteRequest("own-request");

    expect(
      JSON.parse(
        window.localStorage.getItem(DELETED_REQUEST_IDS_STORAGE_KEY) ?? "[]",
      ),
    ).toEqual(["own-request"]);
    expect(await requestService.getRequests()).toEqual([otherRequest]);
    expect(apiClientMock.delete).not.toHaveBeenCalled();
  });

  it("reports when browser storage cannot record a deletion", async () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("Storage unavailable.");
      });

    try {
      await expect(
        requestService.deleteRequest("own-request"),
      ).rejects.toThrow("Could not remove request from browser storage.");
    } finally {
      setItem.mockRestore();
    }
  });
});
