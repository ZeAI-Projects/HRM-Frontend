import type { KeyboardEvent, MouseEvent } from "react";

/**
 * Props that make a whole table row open its "View details" popup, the same
 * way the Leave grid rows behave: click anywhere on the row, or focus it and
 * press Enter / Space. Clicks on buttons, links and form controls inside the
 * row keep their own behaviour.
 */
export function rowActivationProps(onOpen: () => void, label: string) {
  return {
    className: "row-clickable",
    tabIndex: 0,
    role: "button" as const,
    "aria-label": label,
    onClick: (event: MouseEvent<HTMLElement>) => {
      if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
      onOpen();
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        onOpen();
      }
    },
  };
}
