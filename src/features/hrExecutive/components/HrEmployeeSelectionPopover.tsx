import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDownIcon } from "@/assets/icons";
import {
  getGroupPeople,
  type HrEmployeeGroup,
} from "@/features/hrExecutive/data/hrDashboardGroups";
import {
  SearchMagnifierIcon,
  TeamUsersIcon,
} from "@/features/teamLead/components/TeamLeadIcons";
import "./HrEmployeeSelectionPopover.css";

interface HrEmployeeSelectionPopoverProps {
  groups: HrEmployeeGroup[];
  selectedIds: string[];
  onApply: (ids: string[]) => void;
  isHrManager?: boolean;
}

type CheckState = "checked" | "indeterminate" | "unchecked";

function TriCheckbox({
  state,
  onChange,
  ariaLabel,
}: {
  state: CheckState;
  onChange: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "indeterminate" ? "mixed" : state === "checked"}
      aria-label={ariaLabel}
      className={`hr-emp-check hr-emp-check--${state}`}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
    >
      {state === "checked" && (
        <svg viewBox="0 0 12 10" fill="none" aria-hidden="true">
          <path
            d="M1.5 5.2L4.4 8.1L10.5 2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {state === "indeterminate" && (
        <svg viewBox="0 0 12 10" fill="none" aria-hidden="true">
          <path
            d="M2.5 5H9.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}

export function HrEmployeeSelectionPopover({
  groups,
  selectedIds,
  onApply,
  isHrManager = false,
}: HrEmployeeSelectionPopoverProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const allMemberIds = useMemo(
    () => groups.flatMap((group) => getGroupPeople(group).map((m) => m.id)),
    [groups],
  );
  const totalEmployees = allMemberIds.length;

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const query = search.trim().toLowerCase();

  const visibleGroups = useMemo(() => {
    return groups
      .map((group) => {
        if (!query) return { ...group, visibleMembers: group.members };
        const groupMatches =
          group.title.toLowerCase().includes(query) ||
          group.subtitle.toLowerCase().includes(query);
        const matchingMembers = groupMatches
          ? group.members
          : group.members.filter(
              (m) =>
                m.name.toLowerCase().includes(query) ||
                m.id.toLowerCase().includes(query) ||
                m.designation.toLowerCase().includes(query),
            );
        return { ...group, visibleMembers: matchingMembers };
      })
      .filter((group) => group.visibleMembers.length > 0);
  }, [groups, query]);

  const draftSet = useMemo(() => new Set(draftIds), [draftIds]);

  const masterState: CheckState =
    draftIds.length === 0
      ? "unchecked"
      : draftIds.length === totalEmployees
        ? "checked"
        : "indeterminate";

  const selectedGroupsCount = useMemo(
    () =>
      groups.filter((g) => getGroupPeople(g).some((m) => draftSet.has(m.id)))
        .length,
    [draftSet, groups],
  );

  const isAllApplied =
    totalEmployees > 0 && selectedIds.length === totalEmployees;
  const triggerLabel = isAllApplied
    ? "All Employees"
    : selectedIds.length === 0
      ? "No Employees"
      : `${selectedIds.length} Selected`;

  function toggleAll() {
    setDraftIds(masterState === "checked" ? [] : [...allMemberIds]);
  }

  function toggleGroup(group: HrEmployeeGroup) {
    const memberIds = group.members.map((m) => m.id);
    const selectedInGroup = memberIds.filter((id) => draftSet.has(id)).length;
    if (selectedInGroup === memberIds.length) {
      const removeSet = new Set(memberIds);
      setDraftIds((prev) => prev.filter((id) => !removeSet.has(id)));
    } else {
      setDraftIds((prev) => Array.from(new Set([...prev, ...memberIds])));
    }
  }

  function toggleMember(memberId: string) {
    setDraftIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  }

  function toggleCollapse(groupId: string) {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  }

  const groupLabelPlural = isHrManager
    ? selectedGroupsCount === 1
      ? "team"
      : "teams"
    : selectedGroupsCount === 1
      ? "team lead"
      : "team leads";

  return (
    <div className="tl-emp-selector hr-emp-selector" ref={wrapRef}>
      <button
        type="button"
        className="tl-emp-selector__trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setDraftIds(selectedIds);
          setOpen((prev) => !prev);
        }}
      >
        <span className="tl-emp-selector__icon" aria-hidden="true">
          <TeamUsersIcon />
        </span>
        <strong>{triggerLabel}</strong>
        <span className="tl-emp-selector__count">
          · {selectedIds.length}{" "}
          {selectedIds.length === 1 ? "employee" : "employees"}
        </span>
        <ChevronDownIcon className="tl-emp-selector__chevron" />
      </button>

      {open && (
        <div
          className="hr-emp-selector__popover card"
          role="dialog"
          aria-label="Filter team dashboard employees"
        >
          <label className="hr-emp-selector__search">
            <span className="hr-emp-selector__search-icon" aria-hidden="true">
              <SearchMagnifierIcon />
            </span>
            <input
              type="search"
              placeholder="Search team lead, employee or ID"
              aria-label="Search team lead, employee or ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="hr-emp-selector__master">
            <TriCheckbox
              state={masterState}
              onChange={toggleAll}
              ariaLabel="Toggle all employees"
            />
            <div className="hr-emp-selector__master-text">
              <strong>
                {isHrManager
                  ? `My Team & Team Leads (${groups.length})`
                  : `All team leads (${groups.length})`}
              </strong>
              <span>{totalEmployees} employees in total</span>
            </div>
            <button
              type="button"
              className="hr-emp-selector__clear"
              onClick={() => setDraftIds([])}
            >
              Clear
            </button>
          </div>

          <div className="hr-emp-selector__groups">
            {visibleGroups.length === 0 ? (
              <p className="hr-emp-selector__empty">
                No matching teams or employees found.
              </p>
            ) : (
              visibleGroups.map((group) => {
                const selectedInGroup = group.members.filter((m) =>
                  draftSet.has(m.id),
                ).length;
                const groupState: CheckState =
                  selectedInGroup === 0
                    ? "unchecked"
                    : selectedInGroup === group.members.length
                      ? "checked"
                      : "indeterminate";
                const isCollapsed = !query && Boolean(collapsedGroups[group.id]);

                return (
                  <section
                    key={group.id}
                    className={`hr-emp-selector__group${
                      group.isManagerTeam ? " is-manager-team" : ""
                    }`}
                    aria-label={group.title}
                  >
                    <div
                      className="hr-emp-selector__group-head"
                      role="button"
                      tabIndex={0}
                      aria-expanded={!isCollapsed}
                      onClick={() => toggleCollapse(group.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleCollapse(group.id);
                        }
                      }}
                    >
                      <ChevronDownIcon
                        className={`hr-emp-selector__group-chevron${
                          isCollapsed ? " is-collapsed" : ""
                        }`}
                      />
                      {group.lead && (
                        <TriCheckbox
                          state={draftSet.has(group.lead.id) ? "checked" : "unchecked"}
                          onChange={() => toggleMember(group.lead!.id)}
                          ariaLabel={`Select Team Lead ${group.title}`}
                        />
                      )}
                      <div className="hr-emp-selector__group-meta">
                        <strong>{group.title}</strong>
                        <span>{group.subtitle}</span>
                      </div>
                      <span className="hr-emp-selector__group-pill">
                        {selectedInGroup} of {group.members.length}
                      </span>
                    </div>

                    {!isCollapsed && (
                      <div className="hr-emp-selector__members">
                        <div
                          className="hr-emp-selector__select-all"
                          onClick={() => toggleGroup(group)}
                        >
                          <TriCheckbox
                            state={groupState}
                            onChange={() => toggleGroup(group)}
                            ariaLabel={`Select all members under ${group.title}`}
                          />
                          <strong>Select all</strong>
                          <span>{group.members.length} members</span>
                        </div>
                        <div className="hr-emp-selector__member-list">
                        {group.visibleMembers.map((member) => {
                          const checked = draftSet.has(member.id);
                          return (
                            <div
                              key={member.id}
                              className="hr-emp-selector__member"
                              onClick={() => toggleMember(member.id)}
                            >
                              <TriCheckbox
                                state={checked ? "checked" : "unchecked"}
                                onChange={() => toggleMember(member.id)}
                                ariaLabel={`Select ${member.name}`}
                              />
                              <div className="hr-emp-selector__member-info">
                                <strong>{member.name}</strong>
                                <span>{member.id}</span>
                              </div>
                              <span className="hr-emp-selector__member-role">
                                {member.designation}
                              </span>
                            </div>
                          );
                        })}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })
            )}
          </div>

          <footer className="hr-emp-selector__footer">
            <span className="hr-emp-selector__summary">
              {draftIds.length} selected · {selectedGroupsCount} {groupLabelPlural}
            </span>
            <div className="hr-emp-selector__actions">
              <button
                type="button"
                className="hr-emp-selector__btn hr-emp-selector__btn--cancel"
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="hr-emp-selector__btn hr-emp-selector__btn--apply"
                onClick={() => {
                  onApply(draftIds);
                  setOpen(false);
                }}
              >
                Apply
              </button>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
