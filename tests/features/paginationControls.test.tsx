// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PaginationControls } from "@/components/common/PaginationControls";

describe("shared pagination controls", () => {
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
    act(() => root.unmount());
    container.remove();
  });

  it("shows nearby pages, an ellipsis, and the final two pages", () => {
    act(() => {
      root.render(
        <PaginationControls page={1} pageCount={9} onPageChange={vi.fn()} />,
      );
    });

    expect(
      Array.from(
        container.querySelectorAll(".pagination-controls__number"),
      ).map((button) => button.textContent),
    ).toEqual(["1", "2", "3", "8", "9"]);
    expect(
      container.querySelectorAll(".pagination-controls__ellipsis"),
    ).toHaveLength(1);
    expect(
      container
        .querySelector('[aria-label="First page"]')
        ?.getAttribute("disabled"),
    ).not.toBeNull();
    expect(
      container
        .querySelector('[aria-label="Page 1"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");
  });

  it("navigates through first, previous, next, last, and numbered page controls", () => {
    const onPageChange = vi.fn();
    act(() => {
      root.render(
        <PaginationControls
          page={4}
          pageCount={9}
          onPageChange={onPageChange}
        />,
      );
    });

    const click = (label: string) => {
      const button = container.querySelector<HTMLButtonElement>(
        `[aria-label="${label}"]`,
      );
      if (!button) throw new Error(`Missing pagination control: ${label}.`);
      act(() => button.click());
    };

    click("First page");
    click("Previous page");
    click("Page 5");
    click("Next page");
    click("Last page");

    expect(onPageChange.mock.calls.map(([page]) => page)).toEqual([
      1, 3, 5, 5, 9,
    ]);
  });
});
