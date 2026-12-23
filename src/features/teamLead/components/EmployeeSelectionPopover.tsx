import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@/assets/icons";
import {
  SearchMagnifierIcon,
  TeamUsersIcon,
} from "@/features/teamLead/components/TeamLeadIcons";

export interface SelectableMember {
  id: string;
  name: string;
  initials: string;
}

interface EmployeeSelectionPopoverProps {
  members: SelectableMember[];
  selectedIds: string[];
  onApply: (ids: string[]) => void;
  /** Singular noun used in the trigger, e.g. "team lead". Defaults to "employee". */
  noun?: string;
  /** Plural noun used in the trigger. Defaults to `${noun}s`. */
  pluralNoun?: string;
}

export function EmployeeSelectionPopover({
  members,
  selectedIds,
  onApply,
  noun = "employee",
  pluralNoun,
}: EmployeeSelectionPopoverProps) {
  const plural = pluralNoun ?? `${noun}s`;
  const titleCase = (text: string) =>
    text.replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const query = search.trim().toLowerCase();
  const visibleMembers = members.filter(
    (m) =>
      !query ||
      m.name.toLowerCase().includes(query) ||
      m.id.toLowerCase().includes(query),
  );

  const isAllSelected = selectedIds.length === members.length;
  const triggerLabel = isAllSelected
    ? `All ${titleCase(plural)}`
    : selectedIds.length === 0
      ? `No ${titleCase(plural)}`
      : `${selectedIds.length} Selected`;

  function toggleMember(id: string) {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="tl-emp-selector" ref={wrapRef}>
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
          · {selectedIds.length} {selectedIds.length === 1 ? noun : plural}
        </span>
        <ChevronDownIcon className="tl-emp-selector__chevron" />
      </button>

      {open && (
        <div
          className="tl-emp-selector__popover card"
          role="dialog"
          aria-label={`Filter dashboard ${plural}`}
        >
          <label className="tl-search-box tl-search-box--full">
            <span className="tl-search-box__icon" aria-hidden="true">
              <SearchMagnifierIcon />
            </span>
            <input
              type="search"
              placeholder="Search name or ID"
              aria-label={`Search ${noun} name or ID`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="tl-emp-selector__list">
            {visibleMembers.map((member) => {
              const checked = draftIds.includes(member.id);
              return (
                <label key={member.id} className="tl-emp-selector__option">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMember(member.id)}
                  />
                  <span className="tl-members-row__avatar" aria-hidden="true">
                    {member.initials}
                  </span>
                  <span className="tl-emp-selector__name">{member.name}</span>
                  <span className="tl-emp-selector__id">{member.id}</span>
                </label>
              );
            })}
          </div>

          <div className="tl-emp-selector__footer">
            <div className="tl-emp-selector__links">
              <button
                type="button"
                className="tl-link-btn tl-link-btn--primary"
                onClick={() => setDraftIds(members.map((m) => m.id))}
              >
                Select all
              </button>
              <button
                type="button"
                className="tl-link-btn"
                onClick={() => setDraftIds([])}
              >
                Clear
              </button>
            </div>
            <button
              type="button"
              className="btn-primary tl-btn-apply"
              onClick={() => {
                onApply(draftIds);
                setOpen(false);
              }}
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
