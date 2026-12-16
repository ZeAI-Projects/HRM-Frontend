import type {
  RequestDraft,
  RequestKind,
} from "@/features/requests/types/request.types";
import { PERMISSION_BALANCE_SUMMARY } from "@/features/requests/mockData";

export type RequestFieldErrors = Partial<Record<keyof RequestDraft, string>>;
type ExistingRequestDates = Pick<RequestDraft, "startDate" | "endDate">;

function formatDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMinimumRequestDate(
  kind: RequestKind,
  currentDate = new Date(),
): string {
  const minimumDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate(),
  );
  if (kind !== "permission") minimumDate.setDate(minimumDate.getDate() + 1);
  return formatDateInputValue(minimumDate);
}

export function getRequestValidationErrors(
  draft: RequestDraft,
  existingDates?: ExistingRequestDates,
): RequestFieldErrors {
  const errors: RequestFieldErrors = {};
  if (!draft.title.trim()) {
    errors.title = "Enter a request title.";
  }
  if (!draft.description.trim())
    errors.description = "Add a reason for your request.";
  if (draft.description.length > 500)
    errors.description = "Keep the reason within 500 characters.";
  if (!draft.projectName.trim()) errors.projectName = "Select a project name.";
  if (!draft.contactNumber.trim()) {
    errors.contactNumber = "Enter an emergency contact number.";
  } else {
    const digits = draft.contactNumber.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      errors.contactNumber =
        "Enter a valid contact number with 7 to 15 digits.";
    }
  }
  if (!draft.startDate) errors.startDate = "Choose a start date.";
  if (!draft.endDate) errors.endDate = "Choose an end date.";
  if (draft.startDate && draft.endDate && draft.endDate < draft.startDate) {
    errors.endDate = "The end date must be on or after the start date.";
  }
  const minimumDate = getMinimumRequestDate(draft.kind);
  if (
    draft.startDate &&
    draft.startDate < minimumDate &&
    draft.startDate !== existingDates?.startDate
  ) {
    errors.startDate =
      draft.kind === "permission"
        ? "Permission date cannot be in the past."
        : "Choose a date from tomorrow onward.";
  }
  if (
    draft.kind !== "permission" &&
    draft.endDate &&
    draft.endDate < minimumDate &&
    draft.endDate !== existingDates?.endDate
  ) {
    errors.endDate = "Choose an end date from tomorrow onward.";
  }

  if (draft.kind === "leave") {
    if (!draft.leaveType) errors.leaveType = "Select a leave type.";
    if (
      draft.leaveDuration === "half" &&
      draft.startDate &&
      draft.endDate &&
      draft.startDate !== draft.endDate
    ) {
      errors.endDate = "A half-day leave must start and end on the same date.";
    }
  }

  if (draft.kind === "permission") {
    const rawHours = draft.hours.trim();
    const isValidDecimalFormat = /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(rawHours);
    const hours = isValidDecimalFormat ? Number(rawHours) : Number.NaN;
    const quarterUnits = hours * 4;
    const isQuarterIncrement =
      Number.isFinite(hours) &&
      hours >= 0 &&
      Math.abs(quarterUnits - Math.round(quarterUnits)) < 1e-6;

    if (!rawHours) {
      errors.hours = "Enter permission hours.";
    } else if (!isValidDecimalFormat || !Number.isFinite(hours) || hours < 0) {
      errors.hours = "Enter a valid non-negative duration in hours.";
    } else if (!isQuarterIncrement) {
      errors.hours =
        "Enter duration in 0.25-hour increments (e.g., 0, 0.25, 0.5, 0.75, 1).";
    } else if (hours > PERMISSION_BALANCE_SUMMARY.available) {
      errors.hours = `Requested permission hours cannot exceed the ${PERMISSION_BALANCE_SUMMARY.available}-hour available balance.`;
    }
    if (!draft.startTime || !draft.endTime)
      errors.startTime = "Choose a start and end time.";
    else if (draft.endTime <= draft.startTime)
      errors.endTime = "The end time must be after the start time.";
  }

  return errors;
}

export function getRequestValidationError(draft: RequestDraft): string | null {
  return Object.values(getRequestValidationErrors(draft))[0] ?? null;
}
