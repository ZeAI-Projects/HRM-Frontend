export type SortDirection = "ascending" | "descending" | null;
export type SortValue = string | number | null | undefined;

export function sortRows<T>(
  rows: readonly T[],
  direction: SortDirection,
  getValue: (row: T) => SortValue,
  compareValues: (left: SortValue, right: SortValue) => number,
): T[] {
  if (!direction) return [...rows];

  return rows
    .map((row, index) => ({ row, index, value: getValue(row) }))
    .sort((left, right) => {
      const leftMissing = isMissing(left.value);
      const rightMissing = isMissing(right.value);
      if (leftMissing !== rightMissing) return leftMissing ? 1 : -1;

      const comparison = compareValues(left.value, right.value);
      const directedComparison =
        direction === "ascending" ? comparison : -comparison;
      return directedComparison || left.index - right.index;
    })
    .map(({ row }) => row);
}

export function compareTextValues(
  left: SortValue,
  right: SortValue,
): number {
  return String(left ?? "").localeCompare(String(right ?? ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function compareNumberValues(
  left: SortValue,
  right: SortValue,
): number {
  return Number(left) - Number(right);
}

export function dateSortValue(value: string | null | undefined): number | null {
  if (!value) return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : timestamp;
}

export function numberSortValue(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const numericValue =
    typeof value === "number"
      ? value
      : Number.parseFloat(value.replace(/[^\d.+-]/g, ""));
  return Number.isFinite(numericValue) ? numericValue : null;
}

export function timeSortValue(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?\s*$/i.exec(value);
  if (!match) return null;

  const [, hourText, minuteText, meridiem] = match;
  let hour = Number(hourText);
  const minute = Number(minuteText);
  if (minute > 59) return null;

  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (meridiem.toUpperCase() === "PM" ? 12 : 0);
  } else if (hour > 23) {
    return null;
  }

  return hour * 60 + minute;
}

export function prioritySortValue(
  value: string | null | undefined,
  priority: readonly string[],
): number | null {
  if (!value) return null;
  const index = priority.indexOf(value);
  return index < 0 ? null : index;
}

function isMissing(value: SortValue): boolean {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (typeof value === "number" && Number.isNaN(value))
  );
}
