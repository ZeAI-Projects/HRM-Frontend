// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AttendanceToast } from "@/features/dashboard/components/AttendanceToast";

describe("attendance toast", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("announces attendance success and dismisses after five seconds", () => {
    const onDismiss = vi.fn();

    act(() => {
      root.render(
        <AttendanceToast
          message="Clocked out for today. Have a great evening!"
          onDismiss={onDismiss}
        />,
      );
    });

    expect(container.textContent).toContain("Success");
    expect(container.textContent).toContain(
      "Clocked out for today. Have a great evening!",
    );
    expect(container.querySelector('[role="status"]')).not.toBeNull();

    act(() => vi.advanceTimersByTime(4999));
    expect(onDismiss).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("dismisses when the close button is pressed", () => {
    const onDismiss = vi.fn();

    act(() => {
      root.render(
        <AttendanceToast message="Break started." onDismiss={onDismiss} />,
      );
    });
    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          '[aria-label="Dismiss attendance confirmation"]',
        )
        ?.click();
    });

    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
