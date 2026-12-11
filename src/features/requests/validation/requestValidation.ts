import type { RequestDraft } from "@/features/requests/types/request.types";
import { PERMISSION_BALANCE_SUMMARY } from "@/features/requests/mockData";

export type RequestFieldErrors = Partial<Record<keyof RequestDraft, string>>;

export function getRequestValidationErrors(
  draft: RequestDraft,
): RequestFieldErrors {
  const errors: RequestFieldErrors = {};
  if (!draft.title.trim()) {
    errors.title =
      draft.kind === "leave"
        ? "Select a request title."
        : "Enter a request title.";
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
    const hours = Number(draft.hours);
    if (!Number.isFinite(hours) || hours <= 0)
      errors.hours = "Enter permission hours greater than zero.";
    else if (hours > PERMISSION_BALANCE_SUMMARY.available)
      errors.hours = `Requested permission hours cannot exceed the ${PERMISSION_BALANCE_SUMMARY.available}-hour available balance.`;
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
