import { ArrowRightIcon } from "@/features/authentication/components/RoleIcons";
import type { DemoRoleOption } from "@/features/authentication/config/demoRoles";

interface RoleCardProps {
  option: DemoRoleOption;
  /** Full-width variant (Super Admin). */
  wide?: boolean;
  /** This card's sign-in request is in flight. */
  busy?: boolean;
  /** Some sign-in is in flight, so all cards are locked. */
  disabled?: boolean;
  onSelect: (role: DemoRoleOption["role"]) => void;
}

export function RoleCard({ option, wide = false, busy = false, disabled = false, onSelect }: RoleCardProps) {
  const { role, title, subtitle, modules, Icon, badge } = option;

  return (
    <button
      type="button"
      className={`role-card${wide ? " role-card--wide" : ""}${busy ? " is-busy" : ""}`}
      onClick={() => onSelect(role)}
      disabled={disabled}
      aria-busy={busy || undefined}
      data-role={role}
    >
      <span className="role-card__icon">
        <Icon />
      </span>

      <span className="role-card__head">
        <span className="role-card__title">{title}</span>
        <span className="role-card__subtitle">{subtitle}</span>
      </span>

      {modules.length > 0 && <span className="role-card__modules">{modules.join(" · ")}</span>}

      {badge ? (
        <span className="role-card__badge">{busy ? "SIGNING IN..." : badge}</span>
      ) : (
        <span className="role-card__action" aria-hidden="true">
          {busy ? <span className="role-card__spinner" /> : <ArrowRightIcon />}
        </span>
      )}
    </button>
  );
}
