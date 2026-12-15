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
  onSelectAction: (
    action: TeamDirectoryActionOption,
    member: TeamMemberRecord,
  ) => void;
}

export function TeamDirectoryActionMenu({
  member,
  onSelectAction,
}: TeamDirectoryActionMenuProps) {
  return (
    <div
      className="tl-action-menu card"
      role="menu"
      aria-label={`Actions for ${member.name}`}
    >
      {TEAM_DIRECTORY_ACTIONS.map((action) => (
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
    </div>
  );
}
