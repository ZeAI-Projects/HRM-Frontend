// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardWidgetsRow } from "@/features/dashboard/components/DashboardWidgetsRow";
import type { TeamBirthdayItem } from "@/features/dashboard/types/dashboard.types";

const BIRTHDAYS: TeamBirthdayItem[] = [
  {
    id: "birthday-1",
    initials: "RK",
    name: "Rahul Kumar",
    roleDept: "Finance Associate · Finance",
    dateLabel: "TODAY · DEC 15",
    message: "Happy Birthday, Rahul!",
    subMessage: "Have a wonderful birthday and a great year ahead.",
  },
  {
    id: "birthday-2",
    initials: "PN",
    name: "Priya Nair",
    roleDept: "HR Specialist · Human Resources",
    dateLabel: "DEC 18",
    message: "Happy Birthday, Priya!",
    subMessage: "Wishing you continued success and happiness.",
  },
  {
    id: "birthday-3",
    initials: "AS",
    name: "Aarav Sharma",
    roleDept: "Senior Product Designer · Design",
    dateLabel: "DEC 22",
    message: "Happy Birthday, Aarav!",
    subMessage: "Cheers to another inspiring year ahead.",
  },
];

function BirthdayCarousel({ birthdays }: { birthdays: TeamBirthdayItem[] }) {
  const [birthdayIndex, setBirthdayIndex] = useState(0);

  return (
    <MemoryRouter>
      <DashboardWidgetsRow
        announcements={[]}
        holidays={[]}
        birthdays={birthdays}
        birthdayIndex={birthdayIndex}
        onChangeBirthday={setBirthdayIndex}
      />
    </MemoryRouter>
  );
}

describe("dashboard birthday carousel", () => {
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

  function render(birthdays: TeamBirthdayItem[]) {
    act(() => {
      root.render(<BirthdayCarousel birthdays={birthdays} />);
    });
  }

  function activeName() {
    return container.querySelector(".birthday-name")?.textContent;
  }

  function activeDotLabel() {
    return container
      .querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')
      ?.getAttribute("aria-label");
  }

  it("rotates automatically, supports dot navigation, and loops", () => {
    render(BIRTHDAYS);
    expect(activeName()).toBe("Rahul Kumar");
    expect(
      container.querySelectorAll(".carousel-dots button"),
    ).toHaveLength(3);
    expect(container.textContent).not.toContain("Send Wish");

    act(() => vi.advanceTimersByTime(3000));
    expect(activeName()).toBe("Priya Nair");
    expect(activeDotLabel()).toBe("View birthday for Priya Nair");

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="View birthday for Aarav Sharma"]',
        )
        ?.click();
    });
    expect(activeName()).toBe("Aarav Sharma");

    act(() => vi.advanceTimersByTime(3000));
    expect(activeName()).toBe("Rahul Kumar");
  });

  it("pauses rotation while hovered and resumes after mouse leave", () => {
    render(BIRTHDAYS);
    const carousel = container.querySelector<HTMLElement>(
      '[aria-roledescription="carousel"]',
    )!;

    act(() => {
      carousel.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    act(() => vi.advanceTimersByTime(8000));
    expect(activeName()).toBe("Rahul Kumar");

    act(() => {
      carousel.dispatchEvent(
        new MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      );
    });
    act(() => vi.advanceTimersByTime(3000));
    expect(activeName()).toBe("Priya Nair");
  });

  it("includes and cycles all birthday records when there are more than three", () => {
    const fourthBirthday: TeamBirthdayItem = {
      ...BIRTHDAYS[0],
      id: "birthday-4",
      initials: "TM",
      name: "Tara Mehta",
      message: "Happy Birthday, Tara!",
    };
    render([...BIRTHDAYS, fourthBirthday]);
    expect(container.querySelectorAll(".carousel-dots button")).toHaveLength(4);

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="View birthday for Tara Mehta"]',
        )
        ?.click();
    });
    expect(activeName()).toBe("Tara Mehta");

    act(() => vi.advanceTimersByTime(3000));
    expect(activeName()).toBe("Rahul Kumar");
  });

  it("deduplicates employees and renders an empty state without birthdays", () => {
    render([BIRTHDAYS[0], BIRTHDAYS[0], BIRTHDAYS[1]]);
    expect(container.querySelectorAll(".carousel-dots button")).toHaveLength(2);

    render([]);
    expect(container.querySelector(".birthday-empty")?.textContent).toContain(
      "No birthdays today.",
    );
    expect(container.querySelectorAll(".carousel-dots button")).toHaveLength(0);
  });

  it("keeps a single birthday visible without starting a rotation timer", () => {
    render([BIRTHDAYS[0]]);
    act(() => vi.advanceTimersByTime(12000));
    expect(activeName()).toBe("Rahul Kumar");
    expect(vi.getTimerCount()).toBe(0);
  });
});
