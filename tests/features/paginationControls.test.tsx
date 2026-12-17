// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PaginationControls } from "@/components/common/PaginationControls";
import { getPaginationItems } from "@/utils/pagination";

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

  it("shows the initial page window and the final page", () => {
    act(() => {
      root.render(
        <PaginationControls page={1} pageCount={9} onPageChange={vi.fn()} />,
      );
    });

    expect(
      Array.from(
        container.querySelectorAll(".pagination-controls__number"),
      ).map((button) => button.textContent),
    ).toEqual(["1", "2", "3", "4", "9"]);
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

  it.each([
    [1, 1, [1]],
    [1, 2, [1, 2]],
    [3, 5, [1, 2, 3, 4, 5]],
    [1, 10, [1, 2, 3, 4, "ellipsis", 10]],
    [2, 10, [1, 2, 3, 4, "ellipsis", 10]],
    [3, 10, [1, 2, 3, 4, "ellipsis", 10]],
    [4, 10, [1, "ellipsis", 3, 4, 5, "ellipsis", 10]],
    [5, 10, [1, "ellipsis", 4, 5, 6, "ellipsis", 10]],
    [6, 10, [1, "ellipsis", 5, 6, 7, "ellipsis", 10]],
    [9, 10, [1, "ellipsis", 8, 9, 10]],
    [10, 10, [1, "ellipsis", 7, 8, 9, 10]],
    [15, 20, [1, "ellipsis", 14, 15, 16, "ellipsis", 20]],
  ])(
    "builds a unique page window for page %i of %i",
    (page, pageCount, expected) => {
      expect(getPaginationItems(page, pageCount)).toEqual(expected);
    },
  );

  it("omits controls when the result fits on one page", () => {
    act(() => {
      root.render(
        <PaginationControls page={1} pageCount={1} onPageChange={vi.fn()} />,
      );
    });

    expect(container.querySelector('[aria-label="Pagination"]')).toBeNull();
  });

  it("disables forward navigation on the final page", () => {
    act(() => {
      root.render(
        <PaginationControls page={10} pageCount={10} onPageChange={vi.fn()} />,
      );
    });

    expect(
      container
        .querySelector('[aria-label="Next page"]')
        ?.getAttribute("disabled"),
    ).not.toBeNull();
    expect(
      container
        .querySelector('[aria-label="Last page"]')
        ?.getAttribute("disabled"),
    ).not.toBeNull();
    expect(
      container
        .querySelector('[aria-label="Page 10"]')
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
