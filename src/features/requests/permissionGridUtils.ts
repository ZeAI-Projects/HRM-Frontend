import type { EmployeeRequest } from "@/features/requests/types/request.types";
import { getTeamLeadOwnRequestHrApproval } from "@/features/requests/approvalUtils";

export function filterPermissionRequests(
  requests: EmployeeRequest[],
  search: string,
  startDate: string,
  endDate: string,
  tlApproval: string,
  hrApproval: string,
  isTeamLeadOwnRequest = false,
): EmployeeRequest[] {
  const normalizedSearch = search.trim().toLowerCase();
  return requests.filter((request) => {
    if (request.kind !== "permission") return false;
    const matchesSearch =
      !normalizedSearch ||
      `${request.title} ${request.description}`
        .toLowerCase()
        .includes(normalizedSearch);
    const matchesStart = !startDate || request.startDate >= startDate;
    const matchesEnd = !endDate || request.startDate <= endDate;
    const matchesTl =
      tlApproval === "all" || request.teamLeadApproval === tlApproval;
    const effectiveHrApproval = isTeamLeadOwnRequest
      ? getTeamLeadOwnRequestHrApproval(request)
      : request.hrApproval;
    const matchesHr =
      hrApproval === "all" || effectiveHrApproval === hrApproval;
    return (
      matchesSearch && matchesStart && matchesEnd && matchesTl && matchesHr
    );
  });
}
