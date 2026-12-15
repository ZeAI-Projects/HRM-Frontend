import { useState } from "react";
import { ChevronDownIcon, CloseIcon } from "@/assets/icons";
import { TEAM_PROJECTS } from "@/features/teamLead/data/mockTeamLeadData";
import type {
  ClockedInStatus,
  FeedbackStatus,
} from "@/features/teamLead/types/teamLead.types";

export interface TeamDirectoryFilters {
  projects: string[];
  clockedStatus: ClockedInStatus | "";
  feedbackStatus: FeedbackStatus | "";
}

interface TeamDirectoryFilterPopoverProps {
  appliedFilters: TeamDirectoryFilters;
  onApply: (next: TeamDirectoryFilters) => void;
  onClear: () => void;
  onClose: () => void;
}

const CLOCKED_OPTIONS: ClockedInStatus[] = ["Clocked", "Not Yet", "Leave"];
const FEEDBACK_OPTIONS: FeedbackStatus[] = ["Pending", "Completed"];

export function TeamDirectoryFilterPopover({
  appliedFilters,
  onApply,
  onClear,
  onClose,
}: TeamDirectoryFilterPopoverProps) {
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [projects, setProjects] = useState<string[]>(appliedFilters.projects);
  const [clockedStatus, setClockedStatus] = useState<ClockedInStatus | "">(
    appliedFilters.clockedStatus,
  );
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus | "">(
    appliedFilters.feedbackStatus,
  );

  function toggleProject(project: string) {
    setProjects((prev) =>
      prev.includes(project)
        ? prev.filter((item) => item !== project)
        : [...prev, project],
    );
  }

  const projectSummary =
    projects.length === 0
      ? "Select"
      : projects.length === 1
        ? projects[0]
        : `${projects.length} selected`;

  return (
    <div
      className="tl-dir-filter-popover card"
      role="dialog"
      aria-label="Filter team directory"
    >
      <div className="tl-filter-popover__head">
        <h4>Filter</h4>
        <button
          type="button"
          className="tl-filter-popover__close"
          aria-label="Close filter"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="tl-dir-filter-grid">
        <div className="tl-filter-field">
          <span className="tl-filter-field__label">Projects</span>
          <button
            type="button"
            className="tl-dir-project-trigger"
            aria-expanded={projectsOpen}
            onClick={() => setProjectsOpen((prev) => !prev)}
          >
            <span>{projectSummary}</span>
            <ChevronDownIcon />
          </button>

          {projectsOpen && (
            <div className="tl-dir-project-checklist">
              <div className="tl-dir-project-checklist__items">
                {TEAM_PROJECTS.map((project) => (
                  <label key={project} className="tl-dir-project-option">
                    <input
                      type="checkbox"
                      checked={projects.includes(project)}
                      onChange={() => toggleProject(project)}
                    />
                    <span>{project}</span>
                  </label>
                ))}
              </div>
              <div className="tl-dir-project-checklist__links">
                <button
                  type="button"
                  className="tl-link-btn tl-link-btn--primary"
                  onClick={() => setProjects([...TEAM_PROJECTS])}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="tl-link-btn"
                  onClick={() => setProjects([])}
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="tl-dir-filter-right">
          <div className="tl-filter-field">
            <label htmlFor="tl-dir-clocked-select">Clocked Status</label>
            <select
              id="tl-dir-clocked-select"
              value={clockedStatus}
              onChange={(e) =>
                setClockedStatus(e.target.value as ClockedInStatus | "")
              }
            >
              <option value="">Select</option>
              {CLOCKED_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="tl-filter-field">
            <label htmlFor="tl-dir-feedback-select">HR Feedback Status</label>
            <select
              id="tl-dir-feedback-select"
              value={feedbackStatus}
              onChange={(e) =>
                setFeedbackStatus(e.target.value as FeedbackStatus | "")
              }
            >
              <option value="">Select</option>
              {FEEDBACK_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="tl-filter-popover__actions">
        <button
          type="button"
          className="tl-btn-outline"
          onClick={() => {
            setProjects([]);
            setClockedStatus("");
            setFeedbackStatus("");
            onClear();
          }}
        >
          Clear
        </button>
        <button
          type="button"
          className="btn-primary tl-btn-apply"
          onClick={() =>
            onApply({ projects, clockedStatus, feedbackStatus })
          }
        >
          Apply
        </button>
      </div>
    </div>
  );
}
