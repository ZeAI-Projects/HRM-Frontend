import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ROUTES } from "@/constants/routes";
import type { TeamMemberRecord } from "@/features/teamLead/types/teamLead.types";

export interface TeamDirectoryActionOption {
  id: "raise-feedback" | "leaves" | "permissions" | "performance" | "offboarding";
  label: string;
  route: string;
  danger?: boolean;
}

export const TEAM_DIRECTORY_ACTIONS: TeamDirectoryActionOption[] = [
  {
    id: "raise-feedback",
    label: "Raise Feedback",
    route: ROUTES.PERFORMANCE,
  },
  {
    id: "leaves",
    label: "Leaves",
    route: ROUTES.LEAVES,
  },
  {
    id: "permissions",
    label: "Permissions",
    route: ROUTES.PERMISSIONS,
  },
  {
    id: "performance",
    label: "Performance",
    route: ROUTES.PERFORMANCE_DASHBOARD,
  },
  {
    id: "offboarding",
    label: "Off-boarding",
    route: ROUTES.OFFBOARDING,
    danger: true,
  },
];

interface TeamDirectoryActionMenuProps {
  member: TeamMemberRecord;
  /** The kebab button the menu opens from. */
  anchor: HTMLElement | null;
  readOnly?: boolean;
  onDismiss?: () => void;
  onSelectAction: (
    action: TeamDirectoryActionOption,
    member: TeamMemberRecord,
  ) => void;
}

export function TeamDirectoryActionMenu({
  member,
  anchor,
  readOnly = false,
  onDismiss,
  onSelectAction,
}: TeamDirectoryActionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );

  // Rendered in a portal with fixed coordinates so the table's scroll area
  // can never clip it; flips upward when there is no room below.
  useLayoutEffect(() => {
    if (!anchor) return;
    const place = () => {
      const menu = menuRef.current;
      if (!menu) return;
      const trigger = anchor.getBoundingClientRect();
      const { width, height } = menu.getBoundingClientRect();
      const margin = 8;
      const left = Math.max(margin, trigger.left - width - 6);
      let top = trigger.top;
      if (top + height > window.innerHeight - margin) {
        top = trigger.bottom - height;
      }
      top = Math.max(margin, Math.min(top, window.innerHeight - height - margin));
      setPosition({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);

  useLayoutEffect(() => {
    if (!onDismiss) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onDismiss]);

  const actions = readOnly
    ? TEAM_DIRECTORY_ACTIONS.filter(
        (action) =>
          action.id !== "raise-feedback" && action.id !== "offboarding",
      )
    : TEAM_DIRECTORY_ACTIONS;

  return createPortal(
    <div
      ref={menuRef}
      className="tl-action-menu tl-action-menu--floating card"
      role="menu"
      aria-label={`Actions for ${member.name}`}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? "visible" : "hidden",
      }}
    >
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          role="menuitem"
          className={`tl-action-menu__btn ${action.danger ? "is-danger" : ""}`}
          onClick={() => onSelectAction(action, member)}
        >
          {action.label}
        </button>
      ))}
    </div>,
    document.body,
  );
}
