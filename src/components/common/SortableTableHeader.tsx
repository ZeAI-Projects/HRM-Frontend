import type { SortDirection } from "@/utils/sorting";
import "./SortableTableHeader.css";

interface SortableTableHeaderProps {
  label: string;
  sortable?: boolean;
  direction?: SortDirection;
  onSort?: () => void;
}

export function SortableTableHeader({
  label,
  sortable = true,
  direction = null,
  onSort,
}: SortableTableHeaderProps) {
  if (!sortable) return <th>{label}</th>;

  return (
    <th aria-sort={direction ?? "none"}>
      <button
        type="button"
        className="sortable-table-header__button"
        aria-label={`Sort by ${label}`}
        onClick={onSort}
      >
        <span>{label}</span>
        <svg
          className="sortable-table-header__icon"
          viewBox="0 0 8 12"
          aria-hidden="true"
        >
          <path
            className={
              direction === "ascending"
                ? "sortable-table-header__chevron is-active"
                : "sortable-table-header__chevron"
            }
            d="M1.5 4.5 4 2l2.5 2.5"
          />
          <path
            className={
              direction === "descending"
                ? "sortable-table-header__chevron is-active"
                : "sortable-table-header__chevron"
            }
            d="m1.5 7.5 2.5 2.5 2.5-2.5"
          />
        </svg>
      </button>
    </th>
  );
}
