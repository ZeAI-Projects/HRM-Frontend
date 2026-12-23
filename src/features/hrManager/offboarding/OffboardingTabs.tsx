import type { KeyboardEvent } from "react";
import "./OffboardingTabs.css";

export type OffboardingTab = "my" | "team";

const TABS: Array<{ key: OffboardingTab; label: string }> = [
  { key: "my", label: "My Offboarding" },
  { key: "team", label: "Team Offboarding" },
];

interface OffboardingTabsProps {
  active: OffboardingTab;
  onChange: (tab: OffboardingTab) => void;
}

/** HR Manager only: switches between the team grid and the manager's own offboarding request. */
export function OffboardingTabs({ active, onChange }: OffboardingTabsProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      onChange(active === "team" ? "my" : "team");
    }
  }

  return (
    <div
      className="offboarding-tabs"
      role="tablist"
      aria-label="Offboarding views"
    >
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          tabIndex={active === tab.key ? 0 : -1}
          className={active === tab.key ? "is-active" : undefined}
          onClick={() => onChange(tab.key)}
          onKeyDown={handleKeyDown}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
