import type { EmployeeRequest } from "@/features/requests/types/request.types";

/** Sample records treated as loss of pay until the backend sends a LOP flag. */
const SAMPLE_LOP_IDS = new Set([
  "leave-1", "leave-5", "leave-9", "leave-lop",
  "team-leave-1", "team-leave-5", "team-leave-9",
  "team-lead-leave-1", "team-lead-leave-5", "team-lead-leave-9",
  "hr-exec-leave-1", "hr-exec-leave-5",
]);

export function isLopLeave(request: EmployeeRequest): boolean {
  return request.leaveType?.trim().toUpperCase() === "LOP" || SAMPLE_LOP_IDS.has(request.id);
}
