import type { RequestKind } from "@/features/requests/types/request.types";

export interface RequestSummaryField {
  label: string;
  value: string;
}

export function formatSummaryDate(value: string): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatSummaryDateRange(
  startDate: string,
  endDate: string,
): string {
  if (!startDate) return "—";
  const start = formatSummaryDate(startDate);
  return !endDate || startDate === endDate
    ? start
    : `${start} – ${formatSummaryDate(endDate)}`;
}

export function formatSummaryTime(value: string): string {
  if (!value) return "—";
  const [hours, minutes] = value.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function buildRequestSummaryFields(
  kind: RequestKind,
  data: {
    leaveType?: string;
    leaveDuration?: "full" | "half";
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    hours?: string | number;
  },
): RequestSummaryField[] {
  if (kind === "leave") {
    const dateRange = formatSummaryDateRange(data.startDate, data.endDate);
    return [
      { label: "Leave Type", value: data.leaveType || "—" },
      {
        label: "Duration & Dates",
        value:
          data.leaveDuration === "half"
            ? `Half day · ${dateRange}`
            : dateRange,
      },
    ];
  }

  if (kind === "permission") {
    return [
      { label: "Permission Date", value: formatSummaryDate(data.startDate) },
      {
        label: "Duration",
        value: `${formatSummaryTime(data.startTime ?? "")} – ${formatSummaryTime(
          data.endTime ?? "",
        )} (${Number(data.hours ?? 0)}h)`,
      },
    ];
  }

  return [
    {
      label: "Duration & Dates",
      value: formatSummaryDateRange(data.startDate, data.endDate),
    },
  ];
}
