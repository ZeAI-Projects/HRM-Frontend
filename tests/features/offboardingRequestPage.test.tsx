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

const offboardingServiceMock = vi.hoisted(() => ({
  submitRequest: vi.fn(),
  revokeRequest: vi.fn(),
}));

vi.mock("@/features/offboarding/services/offboardingService", () => ({
  offboardingService: offboardingServiceMock,
}));

import { MemoryRouter, useLocation } from "react-router-dom";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";

let container: HTMLDivElement;
let root: Root;

function findButton(label: string): HTMLButtonElement {
  const scope = container.querySelector('[role="dialog"]') ?? container;
  const button = Array.from(scope.querySelectorAll("button")).find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Missing button: ${label}`);
  return button;
}

function clickButton(label: string) {
  act(() => findButton(label).click());
}

function setControlValue(selector: string, value: string, index = 0) {
  const element = container
    .querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >(selector)
    .item(index);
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

function fillRequestForm() {
  setControlValue(".offboarding-date-input input", "2026-12-15", 0);
  setControlValue(".offboarding-date-input input", "2027-02-15", 1);
  setControlValue(".offboarding-field select", "Career Growth");
  setControlValue(".offboarding-field textarea", "Moving to a new role.");
  const checkbox = container.querySelector<HTMLInputElement>(
    ".offboarding-confirmation input",
  );
  if (!checkbox) throw new Error("Missing confirmation checkbox.");
  act(() => checkbox.click());
}

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}</output>;
}

async function clickButtonAndWait(label: string) {
  await act(async () => {
    findButton(label).click();
    await Promise.resolve();
    await Promise.resolve();
  });
}

function renderPage() {
  act(() => {
    root.render(
      <MemoryRouter>
        <OffboardingRequestPage />
        <LocationProbe />
      </MemoryRouter>,
    );
  });
}

describe("offboarding request page", () => {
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
    offboardingServiceMock.submitRequest.mockReset();
    offboardingServiceMock.revokeRequest.mockReset();
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    document.body.style.overflow = "";
  });

  it("starts with an empty request form", () => {
    renderPage();

    expect(
      Array.from(
        container.querySelectorAll<HTMLInputElement>(
          ".offboarding-date-input input",
        ),
      ).map((input) => input.value),
    ).toEqual(["", ""]);
    expect(
      container.querySelector<HTMLSelectElement>(".offboarding-field select")
        ?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLTextAreaElement>(
        ".offboarding-field textarea",
      )?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLInputElement>(
        ".offboarding-confirmation input",
      )?.checked,
    ).toBe(false);
    expect(container.querySelectorAll(".offboarding-document")).toHaveLength(0);
  });

  it("opens the custom calendar from each offboarding date button", () => {
    renderPage();
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".offboarding-date-input__trigger",
      ),
    );
    expect(buttons).toHaveLength(2);
    buttons.forEach((button) => {
      act(() => button.click());
      expect(document.querySelectorAll(".date-picker-calendar")).toHaveLength(
        1,
      );
      act(() => button.click());
      expect(document.querySelectorAll(".date-picker-calendar")).toHaveLength(
        0,
      );
    });
  });

  it("confirms before discarding unsaved changes and returns to the dashboard", () => {
    renderPage();
    fillRequestForm();

    act(() => {
      container.querySelector<HTMLButtonElement>(".page-back-button")?.click();
    });
    expect(container.textContent).toContain("Discard Offboarding Changes?");
    expect(
      container.querySelector('[data-testid="location"]')?.textContent,
    ).toBe("/");

    clickButton("Keep Editing");
    expect(container.textContent).not.toContain("Discard Offboarding Changes?");
    expect(
      container.querySelector<HTMLInputElement>(".offboarding-date-input input")
        ?.value,
    ).toBe("2026-12-15");

    act(() => {
      container.querySelector<HTMLButtonElement>(".page-back-button")?.click();
    });
    clickButton("Discard");
    expect(
      container.querySelector('[data-testid="location"]')?.textContent,
    ).toBe("/dashboard");
  });

  it("transitions through submitted, preview, revoke, and revoked screens", async () => {
    offboardingServiceMock.submitRequest.mockResolvedValue({
      id: "offboarding-1",
      status: "Pending approval",
      submittedOn: "2026-12-10",
    });
    offboardingServiceMock.revokeRequest.mockResolvedValue({
      requestId: "offboarding-1",
      status: "Revoked",
    });
    renderPage();
    fillRequestForm();

    clickButton("Submit");
    expect(container.textContent).toContain("Confirm Offboarding Request");
    expect(container.textContent).toContain("15 December 2026");

    await clickButtonAndWait("Confirm");
    expect(container.textContent).toContain("Offboarding request submitted");
    expect(container.textContent).toContain("Pending approval");

    clickButton("Got it");
    expect(container.textContent).toContain("View Off-boarding Request");
    expect(container.textContent).toContain("Pending approval");

    clickButton("Revoke");
    expect(container.textContent).toContain("Confirm Revoke Offboarding");
    await clickButtonAndWait("Confirm");
    expect(container.textContent).toContain("Offboarding Revoked");

    clickButton("Got it");
    expect(container.textContent).toContain("Initiate Off-boarding Request");
    expect(
      container.querySelector<HTMLInputElement>(".offboarding-date-input input")
        ?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLInputElement>(
        ".offboarding-confirmation input",
      )?.checked,
    ).toBe(false);
    expect(container.querySelectorAll(".offboarding-document")).toHaveLength(0);

    expect(offboardingServiceMock.submitRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        resignationDate: "2026-12-15",
        proposedLastWorkingDay: "2027-02-15",
        reason: "Career Growth",
        comments: "Moving to a new role.",
      }),
    );
    expect(offboardingServiceMock.revokeRequest).toHaveBeenCalledWith(
      "offboarding-1",
    );
  });

  it("shows API failures without advancing to a success screen", async () => {
    offboardingServiceMock.submitRequest.mockRejectedValue(
      new Error("Submission service unavailable."),
    );
    renderPage();
    fillRequestForm();
    clickButton("Submit");
    await clickButtonAndWait("Confirm");

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).toContain("Submission service unavailable.");
    expect(container.textContent).not.toContain(
      "Offboarding request submitted",
    );
  });

  it("automatically fills proposed last working day to 2 months after resignation date", () => {
    renderPage();
    setControlValue(".offboarding-date-input input", "2026-12-15", 0);
    expect(
      container.querySelectorAll<HTMLInputElement>(".offboarding-date-input input")[1]
        ?.value,
    ).toBe("2027-02-15");

    // Handles month-end clamping cleanly (Dec 31 + 2 months -> Feb 28).
    setControlValue(".offboarding-date-input input", "2026-12-31", 0);
    expect(
      container.querySelectorAll<HTMLInputElement>(".offboarding-date-input input")[1]
        ?.value,
    ).toBe("2027-02-28");
  });

  it("keeps the request pending when revocation fails", async () => {
    offboardingServiceMock.submitRequest.mockResolvedValue({
      id: "offboarding-1",
      status: "Pending approval",
      submittedOn: "2026-12-10",
    });
    offboardingServiceMock.revokeRequest.mockRejectedValue(
      new Error("Revoke service unavailable."),
    );
    renderPage();
    fillRequestForm();

    clickButton("Submit");
    await clickButtonAndWait("Confirm");
    clickButton("Got it");
    clickButton("Revoke");
    await clickButtonAndWait("Confirm");

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).toContain("Revoke service unavailable.");
    expect(container.textContent).toContain("Pending approval");
    expect(
      container.querySelector<HTMLButtonElement>(".offboarding-review-revoke")
        ?.disabled,
    ).toBe(false);
  });
});
