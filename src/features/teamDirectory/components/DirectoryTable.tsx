import { useEffect, useRef, useState } from "react";
import type {
  TeamDirectoryEmployee,
  TeamDirectorySortKey,
} from "@/features/teamDirectory/types/teamDirectory.types";

interface DirectoryTableProps {
  employees: TeamDirectoryEmployee[];
  sortKey: TeamDirectorySortKey | null;
  sortDirection: "asc" | "desc";
  onSort: (key: TeamDirectorySortKey) => void;
  onViewProfile: (employee: TeamDirectoryEmployee) => void;
}

const COLUMNS: { key: TeamDirectorySortKey; label: string }[] = [
  { key: "name", label: "Employee" },
  { key: "project", label: "Project" },
  { key: "casualLeaves", label: "Casual Leaves" },
  { key: "sickLeaves", label: "Sick Leaves" },
  { key: "reportsTo", label: "Reports To" },
  { key: "attendance", label: "Clocked In Status" },
  { key: "feedback", label: "Feedback Status" },
];

const ROW_ACTIONS = [
  "Raise Feedback",
  "Leaves",
  "Permissions",
  "Performance",
  "Off-boarding",
];

function SortMark({
  active,
  direction,
}: {
  active: boolean;
  direction: "asc" | "desc";
}) {
  return (
    <svg
      className={`directory-sort-mark ${active ? "is-active" : ""}`}
      viewBox="0 0 12 16"
      aria-hidden="true"
    >
      <path
        d="m3 6 3-3 3 3M3 10l3 3 3-3"
        className={active ? `sort-${direction}` : ""}
      />
    </svg>
  );
}

export function DirectoryTable({
  employees,
  sortKey,
  sortDirection,
  onSort,
  onViewProfile,
}: DirectoryTableProps) {
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openActionId) return;

    function closeActionMenu(event: PointerEvent) {
      const target = event.target as Element;
      if (
        !actionMenuRef.current?.contains(target) &&
        !target.closest(".directory-row-action")
      ) {
        setOpenActionId(null);
      }
    }

    document.addEventListener("pointerdown", closeActionMenu);
    return () => document.removeEventListener("pointerdown", closeActionMenu);
  }, [openActionId]);

  return (
    <div className="directory-table-scroll">
      <table className="directory-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column.key}>
                <button
                  type="button"
                  onClick={() => onSort(column.key)}
                  aria-label={`Sort by ${column.label}`}
                >
                  {column.label}
                  <SortMark
                    active={sortKey === column.key}
                    direction={sortDirection}
                  />
                </button>
              </th>
            ))}
            <th className="directory-action-heading">Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td className="directory-employee-cell">
                <button
                  type="button"
                  className="directory-employee-name"
                  onClick={() => onViewProfile(employee)}
                >
                  {employee.name}
                </button>
                <small>{employee.id}</small>
              </td>
              <td className="directory-project-cell">
                <button
                  type="button"
                  className="directory-project-trigger"
                  title={employee.projects.join(", ")}
                  aria-label={`${employee.project}; hover or focus to view assigned projects`}
                >
                  {employee.project}
                </button>
                <span className="directory-project-tooltip" role="tooltip">
                  {employee.projects.map((project) => (
                    <span key={project}>{project}</span>
                  ))}
                </span>
              </td>
              <td>{employee.casualLeaves} Days</td>
              <td>{employee.sickLeaves} Days</td>
              <td className="directory-manager-cell">{employee.reportsTo}</td>
              <td>
                <span
                  className={`directory-status directory-status--${employee.attendance.toLowerCase().replaceAll(" ", "-")}`}
                >
                  <i />
                  {employee.attendance}
                </span>
              </td>
              <td>
                <span
                  className={`directory-status directory-status--${employee.feedback.toLowerCase()}`}
                >
                  <i />
                  {employee.feedback}
                </span>
              </td>
              <td className="directory-action-cell">
                <div className="directory-action-wrap">
                  <button
                    type="button"
                    className="directory-row-action"
                    aria-label={`Actions for ${employee.name}`}
                    aria-expanded={openActionId === employee.id}
                    onClick={() =>
                      setOpenActionId((current) =>
                        current === employee.id ? null : employee.id,
                      )
                    }
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <circle cx="8" cy="3" r="1.5" />
                      <circle cx="8" cy="8" r="1.5" />
                      <circle cx="8" cy="13" r="1.5" />
                    </svg>
                  </button>
                  {openActionId === employee.id && (
                    <div className="directory-row-menu" ref={actionMenuRef}>
                      {ROW_ACTIONS.map((action) => (
                        <button
                          type="button"
                          className={
                            action === "Off-boarding"
                              ? "directory-row-menu__danger"
                              : undefined
                          }
                          key={action}
                          onClick={() => setOpenActionId(null)}
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {employees.length === 0 && (
            <tr>
              <td colSpan={8} className="directory-no-results">
                No employees match the current search or filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
