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
}));

vi.mock("@/features/requests/services/requestService", () => ({
  requestService: requestServiceMock,
}));

import { MemoryRouter } from "react-router-dom";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";

let container: HTMLDivElement;
let root: Root;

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

function renderPage() {
  act(() => {
    root.render(
      <MemoryRouter>
        <RequestFormPage kind="leave" />
      </MemoryRouter>,
    );
  });
}

function completeForm() {
  setValue("#request-leave-type", "Casual");
  setValue("#request-title", "Family function");
  setValue("#request-project", "Project Phoenix");
  setValue("#request-start-date", "2026-12-10");
  setValue("#request-end-date", "2026-12-10");
  setValue("#request-contact", "+1 555 123 4567");
  setValue("#request-description", "Family event");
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
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("shows field errors when required details are missing", () => {
    renderPage();
    clickButton("Apply");

    expect(container.textContent).toContain("Select a leave type.");
    expect(container.textContent).toContain(
      "Enter an emergency contact number.",
    );
    expect(container.querySelector('[aria-invalid="true"]')).not.toBeNull();
  });

  it("updates half-day dates and the reason character count", () => {
    renderPage();
    setValue("#request-start-date", "2026-12-10");
    const halfDay = container.querySelector<HTMLInputElement>(
      'input[name="leave-duration"][value="half"]',
    );
    if (!halfDay) throw new Error("Missing half-day option.");
    act(() => halfDay.click());

    expect(
      container.querySelector<HTMLInputElement>("#request-end-date")?.value,
    ).toBe("2026-12-10");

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
          ".request-modal__actions .btn-primary",
        )
        ?.click();
      container
        .querySelector<HTMLButtonElement>(
          ".request-modal__actions .btn-primary",
        )
        ?.click();
    });
    expect(requestServiceMock.createRequest).toHaveBeenCalledTimes(1);
    expect(requestServiceMock.createRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "leave",
        title: "Family function",
        leaveType: "Casual",
        leaveDuration: "full",
        startDate: "2026-12-10",
        endDate: "2026-12-10",
      }),
    );

    await act(async () => {
      resolveRequest({});
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Leave request submitted");
  });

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
