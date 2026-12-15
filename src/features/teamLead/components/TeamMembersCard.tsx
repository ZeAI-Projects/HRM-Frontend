import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/assets/icons";
import { ClockedStatusPill } from "@/features/teamLead/components/ClockedStatusPill";
import {
  FilterBarsIcon,
  SearchMagnifierIcon,
} from "@/features/teamLead/components/TeamLeadIcons";
import type {
  ClockedInStatus,
  TeamMemberRecord,
} from "@/features/teamLead/types/teamLead.types";

interface TeamMembersCardProps {
  members: TeamMemberRecord[];
  onSelectMember: (memberId: string) => void;
}

const CLOCKED_STATUS_OPTIONS: ClockedInStatus[] = ["Clocked", "Not Yet", "Leave"];

export function TeamMembersCard({
  members,
  onSelectMember,
}: TeamMembersCardProps) {
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState<ClockedInStatus | "">("");
  const [draftStatus, setDraftStatus] = useState<ClockedInStatus | "">("");
  const filterWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!filterOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        filterWrapRef.current &&
        !filterWrapRef.current.contains(e.target as Node)
      ) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [filterOpen]);

  const query = search.trim().toLowerCase();
  const filteredMembers = members.filter((member) => {
    const matchesQuery =
      !query ||
      member.name.toLowerCase().includes(query) ||
      member.id.toLowerCase().includes(query);
    const matchesStatus =
      !appliedStatus || member.clockedStatus === appliedStatus;
    return matchesQuery && matchesStatus;
  });

  function handleOpenFilter() {
    setDraftStatus(appliedStatus);
    setFilterOpen((prev) => !prev);
  }

  return (
    <article className="panel-card card tl-members-card">
      <div className="tl-members-card__head">
        <div>
          <h3>Team Members</h3>
          <p>Attendance status for assigned team members</p>
        </div>

        <div className="tl-members-card__controls" ref={filterWrapRef}>
          <label className="tl-search-box">
            <span className="tl-search-box__icon" aria-hidden="true">
              <SearchMagnifierIcon />
            </span>
            <input
              type="search"
              placeholder="Search name or employee ID"
              aria-label="Search team member name or employee ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <button
            type="button"
            className={`tl-filter-btn ${appliedStatus ? "is-active" : ""}`}
            aria-label="Filter team members"
            aria-expanded={filterOpen}
            onClick={handleOpenFilter}
          >
            <FilterBarsIcon />
          </button>

          {filterOpen && (
            <div
              className="tl-filter-popover card"
              role="dialog"
              aria-label="Filter team members"
            >
              <div className="tl-filter-popover__head">
                <h4>Filter</h4>
                <button
                  type="button"
                  className="tl-filter-popover__close"
                  aria-label="Close filter"
                  onClick={() => setFilterOpen(false)}
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="tl-filter-field">
                <label htmlFor="tl-members-status-select">Clocked Status</label>
                <select
                  id="tl-members-status-select"
                  value={draftStatus}
                  onChange={(e) =>
                    setDraftStatus(e.target.value as ClockedInStatus | "")
                  }
                >
                  <option value="">Select Status</option>
                  {CLOCKED_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tl-filter-popover__actions">
                <button
                  type="button"
                  className="tl-btn-outline"
                  onClick={() => {
                    setDraftStatus("");
                    setAppliedStatus("");
                    setFilterOpen(false);
                  }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="btn-primary tl-btn-apply"
                  onClick={() => {
                    setAppliedStatus(draftStatus);
                    setFilterOpen(false);
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="tl-members-list-wrap">
        <div className="tl-members-list-cols" aria-hidden="true">
          <span>Member</span>
          <span>Clocked Status</span>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="empty-state">
            No matching team members found.
          </div>
        ) : (
          <ul className="tl-members-list">
            {filteredMembers.map((member) => (
              <li key={member.id} className="tl-members-row">
                <button
                  type="button"
                  className="tl-members-row__person"
                  onClick={() => onSelectMember(member.id)}
                >
                  <span className="tl-members-row__avatar" aria-hidden="true">
                    {member.initials}
                  </span>
                  <span className="tl-members-row__identity">
                    <strong>{member.name}</strong>
                    <small>{member.id}</small>
                  </span>
                </button>
                <ClockedStatusPill status={member.clockedStatus} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
