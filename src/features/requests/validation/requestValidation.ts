import type { RequestDraft } from "@/features/requests/types/request.types";

export function getRequestValidationError(draft: RequestDraft): string | null {
  if (!draft.title.trim()) return "Enter a request title.";
  if (!draft.description.trim()) return "Add a reason for your request.";
  if (!draft.projectName.trim()) return "Select a project name.";
  if (!draft.contactNumber.trim()) return "Enter an emergency contact number.";
  if (!draft.startDate) return "Choose a start date.";
  if (!draft.endDate) return "Choose an end date.";
  if (draft.endDate < draft.startDate)
    return "The end date must be on or after the start date.";

  if (draft.kind === "leave" && !draft.leaveType) {
    return "Select a leave type.";
  }

  if (draft.kind === "permission") {
    const hours = Number(draft.hours);
    if (!Number.isFinite(hours) || hours <= 0)
      return "Enter permission hours greater than zero.";
    if (!draft.startTime || !draft.endTime)
      return "Choose a start and end time.";
    if (draft.endTime <= draft.startTime)
      return "The end time must be after the start time.";
  }

  return null;
}
