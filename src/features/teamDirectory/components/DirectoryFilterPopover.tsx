import { useState } from "react";
import { TEAM_DIRECTORY_PROJECTS } from "@/features/teamDirectory/data/teamDirectory.data";
import type { TeamDirectoryFilters } from "@/features/teamDirectory/types/teamDirectory.types";

interface DirectoryFilterPopoverProps {
  value: TeamDirectoryFilters;
  onChange: (value: TeamDirectoryFilters) => void;
  onClear: () => void;
  onApply: () => void;
  onClose: () => void;
}

const FILTER_FIELDS: {
  key: keyof TeamDirectoryFilters;
  label: string;
  options: readonly string[];
  multiple?: boolean;
}[] = [
  {
    key: "attendance",
    label: "Clocked Status",
    options: ["Clocked", "Not Yet", "Leave"],
  },
  {
    key: "feedback",
    label: "HR Feedback Status",
    options: ["Completed", "Pending"],
  },
] as const;

function FilterField({
  field,
  value,
  onSelect,
}: {
  field: (typeof FILTER_FIELDS)[number];
  value: string | string[];
  onSelect: (value: string | string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];
  const selectedLabel =
    selectedValues.length === 0
      ? "Select"
      : field.multiple && selectedValues.length > 1
        ? `${selectedValues.length} selected`
        : selectedValues.join(", ");

  return (
    <label
      className={`directory-filter-field directory-filter-field--${field.key}`}
    >
      <span>{field.label}</span>
      <span className="directory-filter-select">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {selectedLabel}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3 6 5 5 5-5" />
          </svg>
        </button>
        {open && (
          <span
            className="directory-filter-options"
            role="listbox"
            aria-label={field.label}
          >
            <button
              type="button"
              role="option"
              aria-selected={selectedValues.length === 0}
              onClick={() => {
                onSelect(field.multiple ? [] : "");
                setOpen(false);
              }}
            >
              Select
            </button>
            {field.options.map((option) => (
              <button
                type="button"
                role="option"
                aria-selected={selectedValues.includes(option)}
                key={option}
                onClick={() => {
                  if (field.multiple) {
                    onSelect(
                      selectedValues.includes(option)
                        ? selectedValues.filter(
                            (selected) => selected !== option,
                          )
                        : [...selectedValues, option],
                    );
                  } else {
                    onSelect(option);
                    setOpen(false);
                  }
                }}
              >
                {option}
                {field.multiple && selectedValues.includes(option) && (
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m3 8 3 3 7-7" />
                  </svg>
                )}
              </button>
            ))}
          </span>
        )}
      </span>
    </label>
  );
}

function ProjectFilterField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const allSelected = value.length === TEAM_DIRECTORY_PROJECTS.length;

  return (
    <div className="directory-filter-field directory-filter-projects">
      <span>Projects</span>
      <div
        className="directory-filter-project-list"
        role="group"
        aria-label="Projects"
      >
        <span className="directory-filter-project-select">Select</span>
        <div className="directory-filter-project-options">
          {TEAM_DIRECTORY_PROJECTS.map((project) => (
            <label key={project}>
              <input
                type="checkbox"
                checked={value.includes(project)}
                onChange={() =>
                  onChange(
                    value.includes(project)
                      ? value.filter((selected) => selected !== project)
                      : [...value, project],
                  )
                }
              />
              <span>{project}</span>
            </label>
          ))}
        </div>
        <div className="directory-filter-project-actions">
          <button
            type="button"
            onClick={() =>
              onChange(allSelected ? [] : [...TEAM_DIRECTORY_PROJECTS])
            }
          >
            Select all
          </button>
          <button type="button" onClick={() => onChange([])}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

export function DirectoryFilterPopover({
  value,
  onChange,
  onClear,
  onApply,
  onClose,
}: DirectoryFilterPopoverProps) {
  return (
    <section className="directory-filter-popover" aria-label="Filter employees">
      <button
        type="button"
        className="directory-filter-close"
        aria-label="Close filters"
        onClick={onClose}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>
      <h2>Filter</h2>
      <div className="directory-filter-grid">
        <ProjectFilterField
          value={value.project}
          onChange={(project) => onChange({ ...value, project })}
        />
        {FILTER_FIELDS.map((field) => (
          <FilterField
            key={field.key}
            field={field}
            value={value[field.key]}
            onSelect={(nextValue) =>
              onChange({
                ...value,
                [field.key]: nextValue,
              } as TeamDirectoryFilters)
            }
          />
        ))}
      </div>
      <footer>
        <button
          type="button"
          className="directory-filter-clear"
          onClick={onClear}
        >
          Clear
        </button>
        <button
          type="button"
          className="directory-filter-apply"
          onClick={onApply}
        >
          Apply
        </button>
      </footer>
    </section>
  );
}
