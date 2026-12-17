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
  createRequest: vi.fn(),
  getRequests: vi.fn(),
  updateRequest: vi.fn(),
}));

const currentUserMock = vi.hoisted(() => ({
  value: {
    id: "ZeAI001",
    name: "Alex Morgan",
    initials: "AM",
    email: "alex.morgan@zeaisoft.com",
    role: "Employee",
    demoRole: "employee",
  },
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

vi.mock("@/hooks/useCurrentUser", () => ({
  useCurrentUser: () => currentUserMock.value,
}));

import { MemoryRouter, useLocation } from "react-router-dom";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { getMinimumRequestDate } from "@/features/requests/validation/requestValidation";
import type {
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";

let container: HTMLDivElement;
let root: Root;

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  const monthText = String(date.getMonth() + 1).padStart(2, "0");
  const dayText = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${monthText}-${dayText}`;
}

function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateRange(startDate: string, endDate: string): string {
  const start = formatDate(startDate);
  return startDate === endDate ? start : `${start} – ${formatDate(endDate)}`;
}

function setValue(selector: string, value: string) {
  const element = container.querySelector<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >(selector);
  if (!element) throw new Error(`Missing form control: ${selector}`);

  const prototype =
    element instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  if (!setter) throw new Error("Could not update the form control.");
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(
      new Event(element instanceof HTMLSelectElement ? "change" : "input", {
        bubbles: true,
      }),
    );
  });
}

function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Missing button: ${label}`);
  act(() => button.click());
}

const EXISTING_LEAVE_REQUEST: EmployeeRequest = {
  id: "request-edit-title",
  kind: "leave",
  title: "Project planning day",
  description: "Planning session",
  projectName: "Project Phoenix",
  startDate: getMinimumRequestDate("leave"),
  endDate: getMinimumRequestDate("leave"),
  contactNumber: "+1 555 123 4567",
  leaveType: "Casual",
  leaveDuration: "full",
  employeeName: "Alex Morgan",
  employeeId: "ZeAI001",
  managerName: "Maya Chen",
  managerId: "ZeAI002",
  requestedOn: "2026-12-01",
  status: "Pending",
  teamLeadApproval: "Pending",
  hrApproval: "Not sent",
};

function renderPage(kind: RequestKind = "leave") {
  act(() => {
    root.render(
      <MemoryRouter>
        <RequestFormPage kind={kind} />
        <LocationProbe />
      </MemoryRouter>,
    );
  });
}

function LocationProbe() {
  const location = useLocation();
  const state = location.state as { requestView?: string } | null;
  return (
    <output data-testid="location" data-request-view={state?.requestView}>
      {location.pathname}
    </output>
  );
}

function renderEditPage(request: EmployeeRequest) {
  act(() => {
    root.render(
      <MemoryRouter
        initialEntries={[{ pathname: "/leaves/request", state: { request } }]}
      >
        <RequestFormPage kind={request.kind} />
        <LocationProbe />
      </MemoryRouter>,
    );
  });
}

function completeForm() {
  const startDate = getMinimumRequestDate("leave");
  setValue("#request-leave-type", "Casual");
  setValue("#request-title", "  Team offsite  ");
  setValue("#request-project", "Project Phoenix");
  setValue("#request-start-date", startDate);
  setValue("#request-end-date", startDate);
  setValue("#request-contact", "+1 555 123 4567");
  setValue("#request-description", "Family event");
}

function completeRequestForm(kind: RequestKind) {
  const startDate = getMinimumRequestDate(kind);
  if (kind === "leave") setValue("#request-leave-type", "Casual");
  setValue("#request-title", "Team offsite");
  setValue("#request-project", "Project Phoenix");
  setValue("#request-start-date", startDate);
  if (kind !== "permission") {
    setValue("#request-end-date", addDays(startDate, 1));
  }
  setValue("#request-contact", "+1 555 123 4567");
  setValue("#request-description", "Family event");
  if (kind === "permission") {
    setValue("#request-hours", "2");
    setValue("#request-start-time", "10:00");
    setValue("#request-end-time", "12:00");
  }
}

describe("leave request page", () => {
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
    requestServiceMock.createRequest.mockReset();
    requestServiceMock.getRequests
      .mockReset()
      .mockResolvedValue([EXISTING_LEAVE_REQUEST]);
    requestServiceMock.updateRequest.mockReset();
    currentUserMock.value = {
      id: "ZeAI001",
      name: "Alex Morgan",
      initials: "AM",
      email: "alex.morgan@zeaisoft.com",
      role: "Employee",
      demoRole: "employee",
    };
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("shows field errors when required details are missing", () => {
    renderPage();
    clickButton("Apply");

    expect(container.textContent).toContain("Enter a request title.");
    expect(container.textContent).toContain("Select a leave type.");
    expect(container.textContent).toContain(
      "Enter an emergency contact number.",
    );
    expect(container.querySelector('[aria-invalid="true"]')).not.toBeNull();
  });

  it.each([
    {
      kind: "leave" as const,
      label: "Leave Title",
      placeholder: "Enter leave title",
      dateFieldCount: 2,
      dropdownCount: 2,
    },
    {
      kind: "permission" as const,
      label: "Permission Title",
      placeholder: "Enter permission title",
      dateFieldCount: 1,
      dropdownCount: 3,
    },
    {
      kind: "wfh" as const,
      label: "WFH Title",
      placeholder: "Enter WFH title",
      dateFieldCount: 2,
      dropdownCount: 1,
    },
  ])(
    "renders $label as a free-text input",
    ({ kind, label, placeholder, dateFieldCount, dropdownCount }) => {
      renderPage(kind);

      const titleInput =
        container.querySelector<HTMLInputElement>("#request-title");
      expect(titleInput?.type).toBe("text");
      expect(titleInput?.placeholder).toBe(placeholder);
      expect(
        container.querySelector("label[for='request-title']")?.textContent,
      ).toContain(label);
      expect(
        container.querySelectorAll(".request-date-input__trigger svg"),
      ).toHaveLength(dateFieldCount);
      expect(
        container.querySelectorAll(".request-select__chevron"),
      ).toHaveLength(dropdownCount);
    },
  );

  it.each([
    { kind: "leave" as const, layoutClass: "request-approval-flow--two-stage" },
    { kind: "permission" as const, layoutClass: "request-approval-flow--two-stage" },
    { kind: "wfh" as const, layoutClass: "request-approval-flow--two-stage" },
  ])(
    "shows the HR-only approval flow for a Team Lead's $kind request",
    ({ kind, layoutClass }) => {
      currentUserMock.value = {
        id: "ZeAI002",
        name: "Maya Chen",
        initials: "MC",
        email: "maya.chen@zeaisoft.com",
        role: "Team Lead",
        demoRole: "team-lead",
      };
      renderPage(kind);

      const approvalFlow = container.querySelector(".request-approval-flow");
      const stages = Array.from(
        container.querySelectorAll(".request-approval-flow ol li"),
      );
      expect(approvalFlow?.classList.contains(layoutClass)).toBe(true);
      expect(
        stages.map((stage) => stage.querySelector("strong")?.textContent),
      ).toEqual(["Requested", "HR Approval"]);
      expect(
        stages.map((stage) => stage.querySelector("small")?.textContent),
      ).toEqual([undefined, undefined]);
    },
  );

  it.each([
    { kind: "leave" as const, count: 2 },
    { kind: "permission" as const, count: 1 },
    { kind: "wfh" as const, count: 2 },
  ])(
    "opens each $kind custom date calendar and preserves the correct minimum",
    ({ kind, count }) => {
      renderPage(kind);
      const inputs = Array.from(
        container.querySelectorAll<HTMLInputElement>('input[type="date"]'),
      );
      const buttons = Array.from(
        container.querySelectorAll<HTMLButtonElement>(
          ".request-date-input__trigger",
        ),
      );
      expect(buttons).toHaveLength(count);
      buttons.forEach((button) => {
        act(() => button.click());
        expect(
          document.querySelectorAll(".date-picker-calendar"),
        ).toHaveLength(1);
        act(() => button.click());
        expect(
          document.querySelectorAll(".date-picker-calendar"),
        ).toHaveLength(0);
      });
      expect(inputs[0]?.min).toBe("");
      if (kind !== "permission") {
        expect(inputs[1]?.min).toBe("");
      }
    },
  );

  it.each([
    {
      kind: "leave" as const,
      titles: ["Requested", "TL Approval", "HR Approval"],
      details: ["Employee", "Level 1", "Level 2"],
      layoutClass: "request-approval-flow--three-stage",
    },
    {
      kind: "wfh" as const,
      titles: ["Requested", "TL Approval", "HR Approval"],
      details: ["Employee", "Level 1", "Level 2"],
      layoutClass: "request-approval-flow--three-stage",
    },
    {
      kind: "permission" as const,
      titles: ["Requested", "TL Approval"],
      details: ["Employee", "Level 1"],
      layoutClass: "request-approval-flow--two-stage",
    },
  ])(
    "shows the correct approval stages for $kind requests",
    ({ kind, titles, details, layoutClass }) => {
      renderPage(kind);

      const approvalFlow = container.querySelector(".request-approval-flow");
      const stages = Array.from(
        container.querySelectorAll(".request-approval-flow ol li"),
      );
      expect(approvalFlow?.classList.contains(layoutClass)).toBe(true);
      expect(
        stages.map((stage) => stage.querySelector("strong")?.textContent),
      ).toEqual(titles);
      expect(
        stages.map((stage) => stage.querySelector("small")?.textContent),
      ).toEqual(details);
      expect(container.textContent).toContain(
        "Your request follows this approval sequence.",
      );
    },
  );

  it("loads an existing owned request into the shared edit form", async () => {
    renderEditPage(EXISTING_LEAVE_REQUEST);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    const titleInput =
      container.querySelector<HTMLInputElement>("#request-title");

    expect(titleInput?.type).toBe("text");
    expect(titleInput?.value).toBe("Project planning day");
    expect(container.textContent).toContain("Edit Leave Request");
  });

  it("updates an owned request instead of creating a duplicate", async () => {
    requestServiceMock.updateRequest.mockResolvedValue({
      ...EXISTING_LEAVE_REQUEST,
      title: "Updated planning day",
    });
    renderEditPage(EXISTING_LEAVE_REQUEST);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    setValue("#request-title", "Updated planning day");
    clickButton("Review Changes");

    await act(async () => {
      container
        .querySelector<HTMLButtonElement>(
          ".request-confirmation-modal__actions button:last-child",
        )
        ?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(requestServiceMock.updateRequest).toHaveBeenCalledWith(
      EXISTING_LEAVE_REQUEST.id,
      expect.objectContaining({
        kind: "leave",
        title: "Updated planning day",
        leaveType: "Casual",
      }),
    );
    expect(requestServiceMock.createRequest).not.toHaveBeenCalled();
    expect(container.textContent).toContain("Leave request updated");
  });

  it("rejects a manipulated route state for another employee's request", async () => {
    const otherEmployeeRequest = {
      ...EXISTING_LEAVE_REQUEST,
      id: "other-employee-request",
      employeeName: "Avery Smith",
      employeeId: "ZeAI999",
    };
    requestServiceMock.getRequests.mockResolvedValue([otherEmployeeRequest]);
    renderEditPage(otherEmployeeRequest);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      container.querySelector<HTMLInputElement>("#request-title")?.value,
    ).toBe("");
    expect(
      container.querySelector('[data-testid="location"]')?.textContent,
    ).toBe("/leaves");
    expect(requestServiceMock.updateRequest).not.toHaveBeenCalled();
  });

  it("prepopulates permission-specific fields while editing", async () => {
    const permissionRequest: EmployeeRequest = {
      ...EXISTING_LEAVE_REQUEST,
      id: "permission-edit",
      kind: "permission",
      hours: 2,
      startTime: "10:00",
      endTime: "12:00",
    };
    requestServiceMock.getRequests.mockResolvedValue([permissionRequest]);
    renderEditPage(permissionRequest);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      container.querySelector<HTMLInputElement>("#request-hours")?.value,
    ).toBe("2");
    expect(
      container.querySelector<HTMLInputElement>("#request-start-time")?.value,
    ).toBe("10:00");
    expect(
      container.querySelector<HTMLInputElement>("#request-end-time")?.value,
    ).toBe("12:00");
  });

  it("prepopulates WFH fields while editing", async () => {
    const wfhRequest: EmployeeRequest = {
      ...EXISTING_LEAVE_REQUEST,
      id: "wfh-edit",
      kind: "wfh",
    };
    requestServiceMock.getRequests.mockResolvedValue([wfhRequest]);
    renderEditPage(wfhRequest);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      container.querySelector<HTMLInputElement>("#request-title")?.value,
    ).toBe("Project planning day");
    expect(
      container.querySelector<HTMLInputElement>("#request-start-date")?.value,
    ).toBe(wfhRequest.startDate);
    expect(
      container.querySelector<HTMLInputElement>("#request-end-date")?.value,
    ).toBe(wfhRequest.endDate);
  });

  it("updates half-day dates and the reason character count", () => {
    renderPage();
    const startDate = getMinimumRequestDate("leave");
    setValue("#request-start-date", startDate);
    const halfDay = container.querySelector<HTMLInputElement>(
      'input[name="leave-duration"][value="half"]',
    );
    if (!halfDay) throw new Error("Missing half-day option.");
    act(() => halfDay.click());

    expect(
      container.querySelector<HTMLInputElement>("#request-end-date")?.value,
    ).toBe(startDate);

    setValue("#request-description", "A short reason");
    expect(
      container.querySelector(".request-character-count")?.textContent,
    ).toBe("14 / 500");
  });

  it("submits a valid request and prevents duplicate submission", async () => {
    let resolveRequest: (value: object) => void = () => undefined;
    requestServiceMock.createRequest.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    renderPage();
    completeForm();
    clickButton("Apply");
    expect(container.textContent).toContain("Confirm Leave Request");

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          ".request-confirmation-modal__actions button:last-child",
        )
        ?.click();
      container
        .querySelector<HTMLButtonElement>(
          ".request-confirmation-modal__actions button:last-child",
        )
        ?.click();
    });
    expect(requestServiceMock.createRequest).toHaveBeenCalledTimes(1);
    expect(requestServiceMock.createRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "leave",
        title: "Team offsite",
        leaveType: "Casual",
        leaveDuration: "full",
        startDate: getMinimumRequestDate("leave"),
        endDate: getMinimumRequestDate("leave"),
      }),
    );

    await act(async () => {
      resolveRequest({});
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Leave request submitted");
  });

  it.each([
    {
      kind: "leave" as const,
      heading: "Confirm Leave Request",
      question: "Are you sure you want to submit this leave request?",
      labels: ["Leave Type", "Duration & Dates"],
    },
    {
      kind: "permission" as const,
      heading: "Confirm Permission Request",
      question: "Are you sure you want to submit this permission request?",
      labels: ["Permission Date", "Duration"],
    },
    {
      kind: "wfh" as const,
      heading: "Confirm WFH Request",
      question: "Are you sure you want to submit this WFH request?",
      labels: ["Duration & Dates"],
    },
  ])(
    "shows the $kind SVG summary and returns to the form on cancel",
    ({ kind, heading, question, labels }) => {
      renderPage(kind);
      completeRequestForm(kind);
      clickButton("Apply");
      const startDate = getMinimumRequestDate(kind);
      const endDate = kind === "permission" ? startDate : addDays(startDate, 1);
      const values =
        kind === "permission"
          ? [formatDate(startDate), "10:00 AM – 12:00 PM (2h)"]
          : kind === "leave"
            ? ["Casual", formatDateRange(startDate, endDate)]
            : [formatDateRange(startDate, endDate)];

      expect(
        container.querySelector("#request-confirmation-title")?.textContent,
      ).toBe(heading);
      expect(
        container.querySelector("#request-confirmation-question")?.textContent,
      ).toBe(question);
      expect(
        container.querySelector("#request-confirmation-support")?.textContent,
      ).toBe("Please review the details before proceeding.");
      const summaryRows = Array.from(
        container.querySelectorAll(
          ".request-confirmation-modal__summary dl div",
        ),
      );
      expect(
        summaryRows.map((row) => row.querySelector("dt")?.textContent),
      ).toEqual(labels);
      expect(
        summaryRows.map((row) => row.querySelector("dd")?.textContent),
      ).toEqual(values);
      expect(
        container.querySelector(".request-confirmation-modal"),
      ).not.toBeNull();

      act(() => {
        container
          .querySelector<HTMLButtonElement>(
            ".request-confirmation-modal__actions button:first-child",
          )
          ?.click();
      });
      expect(container.querySelector(".request-confirmation-modal")).toBeNull();
      expect(requestServiceMock.createRequest).not.toHaveBeenCalled();
    },
  );

  it.each([
    { kind: "leave" as const, submitted: "Leave request submitted" },
    {
      kind: "permission" as const,
      submitted: "Permission request submitted",
    },
    { kind: "wfh" as const, submitted: "WFH request submitted" },
  ])("submits the confirmed $kind request", async ({ kind, submitted }) => {
    requestServiceMock.createRequest.mockResolvedValueOnce({});
    renderPage(kind);
    completeRequestForm(kind);
    clickButton("Apply");

    await act(async () => {
      container
        .querySelector<HTMLButtonElement>(
          ".request-confirmation-modal__actions button:last-child",
        )
        ?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(requestServiceMock.createRequest).toHaveBeenCalledTimes(1);
    expect(requestServiceMock.createRequest).toHaveBeenCalledWith(
      expect.objectContaining({ kind }),
    );
    expect(container.textContent).toContain(submitted);
  });

  it.each([
    { kind: "leave" as const },
    { kind: "permission" as const },
    { kind: "wfh" as const },
  ])(
    "returns a Team Lead to My $kind after submission",
    async ({ kind }) => {
      currentUserMock.value = {
        id: "ZeAI002",
        name: "Maya Chen",
        initials: "MC",
        email: "maya.chen@zeaisoft.com",
        role: "Team Lead",
        demoRole: "team-lead",
      };
      requestServiceMock.createRequest.mockResolvedValueOnce({});
      renderPage(kind);
      completeRequestForm(kind);
      clickButton("Apply");

      await act(async () => {
        container
          .querySelector<HTMLButtonElement>(
            ".request-confirmation-modal__actions button:last-child",
          )
          ?.click();
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(container.textContent).toContain("Status: Pending HR approval");
      expect(container.textContent).toContain("It will be reviewed by HR.");
      clickButton("Got it");
      expect(
        container.querySelector('[data-testid="location"]')?.textContent,
      ).toBe(kind === "leave" ? "/leaves" : `/${kind === "permission" ? "permissions" : "wfh"}`);
      expect(
        container.querySelector('[data-testid="location"]')?.getAttribute(
          "data-request-view",
        ),
      ).toBe("my");
    },
  );

  it("shows submission failures and offers retry", async () => {
    requestServiceMock.createRequest.mockRejectedValueOnce(
      new Error("Service unavailable"),
    );
    renderPage();
    completeForm();
    clickButton("Apply");
    await act(async () => {
      clickButton("Confirm");
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Service unavailable");
    expect(container.textContent).toContain("Retry");
  });

  it("asks before discarding edited form data", () => {
    renderPage();
    setValue("#request-contact", "5551234567");
    clickButton("Cancel");

    expect(container.textContent).toContain("Discard changes?");
    clickButton("Keep editing");
    expect(container.textContent).not.toContain("Discard changes?");
  });
});
