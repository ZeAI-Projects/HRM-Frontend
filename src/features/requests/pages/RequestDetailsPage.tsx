import { useCallback, useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  type Location,
} from "react-router-dom";
import { CheckIcon, CloseIcon, ListMenuIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import {
  getDemoRoleConfig,
  hasHrWorkspace,
  HR_ROLE_WORK_INFO,
  isSuperAdmin,
} from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  canHrReviewRequest,
  getRequesterRole,
  getTeamLeadOwnRequestHrApproval,
  isSingleStageRequest,
  REQUESTER_ROLE_LABEL,
} from "@/features/requests/approvalUtils";
import {
  RequestConfirmationModal,
  RequestSubmissionModal,
} from "@/features/requests/components/RequestActionModals";
import { buildRequestSummaryFields } from "@/features/requests/utils/requestSummary";
import { requestService } from "@/features/requests/services/requestService";
import { teamRequestService } from "@/features/teamLead/services/teamRequestService";
import { formatRequestTime } from "@/features/requests/utils/formatRequestTime";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import "@/features/requests/styles/requestModals.css";
import "./RequestDetailsPage.css";

interface RequestDetailsPageProps {
  kind: RequestKind;
  isTeamLead?: boolean;
}

const ROUTES_BY_KIND: Record<RequestKind, string> = {
  leave: ROUTES.LEAVES,
  permission: ROUTES.PERMISSIONS,
  wfh: ROUTES.WFH,
};

function formatDate(date: string): string {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(date: string): string {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

function getLeaveTotalDuration(request: EmployeeRequest): string {
  if (
    request.leaveDuration === "half" &&
    request.startDate === request.endDate
  ) {
    return "Half Day";
  }
  if (!request.startDate || !request.endDate) return "—";

  const start = new Date(`${request.startDate}T00:00:00`).getTime();
  const end = new Date(`${request.endDate}T00:00:00`).getTime();
  const days = Math.floor((end - start) / 86_400_000) + 1;
  if (!Number.isFinite(days) || days < 1) return "—";
  return `${days} ${days === 1 ? "Day" : "Days"}`;
}

function SummaryField({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt>{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}

function approvalStateClass(state: ApprovalState): string {
  switch (state) {
    case "Approved":
      return "is-complete";
    case "Pending":
      return "is-pending";
    case "Rejected":
      return "is-rejected";
    case "Not sent":
      return "is-not-started";
  }
}

function approvalStageText(state: ApprovalState, reviewedOn?: string): string {
  if (state === "Approved") {
    return `Approved${reviewedOn ? ` · ${formatShortDate(reviewedOn)}` : ""}`;
  }
  if (state === "Rejected") {
    return `Rejected${reviewedOn ? ` · ${formatShortDate(reviewedOn)}` : ""}`;
  }
  return state === "Pending" ? "Pending review" : "Not started";
}

function approvalFlowMessage(
  request: EmployeeRequest,
  kind: RequestKind,
  isSingleStage: boolean,
  requestedBy = "Employee",
  isManagerApproval = false,
): string {
  if (isSingleStage) {
    const hrApproval = getTeamLeadOwnRequestHrApproval(request);
    const approver = isManagerApproval ? "approval" : "HR approval";
    const completedBy = isManagerApproval ? "" : " by HR";
    if (hrApproval === "Rejected") return `Request rejected${completedBy}.`;
    if (hrApproval === "Approved") return `Approval completed${completedBy}.`;
    if (hrApproval === "Pending") {
      return `Requested by ${requestedBy}. Awaiting ${approver}.`;
    }
    return `Requested by ${requestedBy}. ${approver[0].toUpperCase()}${approver.slice(1)} has not started.`;
  }
  if (request.teamLeadApproval === "Rejected") {
    return "Request rejected by Team Lead.";
  }
  if (request.teamLeadApproval === "Pending") {
    return "Requested by Employee. Awaiting TL approval.";
  }
  if (request.teamLeadApproval === "Not sent") {
    return "Requested by Employee. Team Lead approval has not started.";
  }
  if (kind === "permission") {
    return "Approval completed by Team Lead.";
  }
  if (request.hrApproval === "Rejected") {
    return "Request rejected by HR.";
  }
  if (request.hrApproval === "Approved") {
    return "Approval completed by Team Lead and HR.";
  }
  return "Approval completed by Team Lead. Awaiting HR approval.";
}

function canRevokeRequest(
  request: EmployeeRequest,
  isTeamLead: boolean,
  isTeamRequest: boolean,
): boolean {
  if (isTeamRequest) return false;
  if (request.status === "Rejected") return false;
  if (isTeamLead) {
    return getTeamLeadOwnRequestHrApproval(request) === "Approved";
  }
  return (
    request.teamLeadApproval === "Approved" || request.hrApproval === "Approved"
  );
}

export function RequestDetailsPage({
  kind,
  isTeamLead = false,
}: RequestDetailsPageProps) {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useCurrentUser();
  const isAdminReadOnly = isSuperAdmin(user.demoRole);
  const isHrRole = hasHrWorkspace(user.demoRole);
  const canViewTeamRequests = isTeamLead || isHrRole;
  const routeState = location.state as {
    backgroundLocation?: Pick<Location, "pathname" | "search" | "hash">;
    requestView?: "my" | "team";
    teamRequest?: boolean;
  } | null;
  const isTeamRequest = canViewTeamRequests && routeState?.teamRequest === true;
  const isTeamLeadOwnRequest = isTeamLead && !isTeamRequest;
  const isHrOwnRequest = isHrRole && !isTeamRequest;
  const isSingleStageHrOwnRequest = isTeamLeadOwnRequest || isHrOwnRequest;
  const [request, setRequest] = useState<EmployeeRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [updatingApproval, setUpdatingApproval] = useState(false);
  const [revokeStep, setRevokeStep] = useState<"confirm" | "submitted" | null>(
    null,
  );
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allRequests = isTeamRequest
        ? await teamRequestService.getTeamRequests(kind)
        : await requestService.getRequests();
      const match = allRequests.find(
        (item) => item.id === requestId && item.kind === kind,
      );
      setRequest(match ?? null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load request details.",
      );
    } finally {
      setLoading(false);
    }
  }, [isTeamRequest, kind, requestId]);

  useEffect(() => {
    void loadRequest();
  }, [loadRequest]);

  const closeDetails = useCallback(() => {
    const backgroundLocation = routeState?.backgroundLocation;
    const nextRequestView =
      routeState?.requestView ??
      (isSingleStageHrOwnRequest ? "my" : undefined);
    navigate(
      backgroundLocation
        ? {
            pathname: backgroundLocation.pathname,
            search: backgroundLocation.search,
            hash: backgroundLocation.hash,
          }
        : ROUTES_BY_KIND[kind],
      nextRequestView
        ? { state: { requestView: nextRequestView } }
        : undefined,
    );
  }, [
    isSingleStageHrOwnRequest,
    kind,
    navigate,
    routeState?.backgroundLocation,
    routeState?.requestView,
  ]);

  async function handleConfirmRevoke() {
    if (!request || revoking) return;
    setRevoking(true);
    setRevokeError(null);
    try {
      if (typeof requestService.revokeRequest === "function") {
        await requestService.revokeRequest(request.id);
      } else {
        await requestService.deleteRequest(request.id);
      }
      setRevokeStep("submitted");
    } catch (revokeActionError) {
      setRevokeError(
        revokeActionError instanceof Error
          ? revokeActionError.message
          : "Could not revoke the request.",
      );
    } finally {
      setRevoking(false);
    }
  }

  async function approveOwnRequest() {
    if (!request || updatingApproval) return;
    setUpdatingApproval(true);
    setApprovalError(null);
    try {
      setRequest(await requestService.approveOwnRequest(request.id));
    } catch (updateError) {
      setApprovalError(
        updateError instanceof Error
          ? updateError.message
          : "Could not approve the request.",
      );
    } finally {
      setUpdatingApproval(false);
    }
  }

  async function updateTeamLeadApproval(decision: "Approved" | "Rejected") {
    if (!request || updatingApproval) return;
    setUpdatingApproval(true);
    setApprovalError(null);
    try {
      setRequest(
        isHrRole
          ? await teamRequestService.updateHrApproval(request.id, decision)
          : await teamRequestService.updateTeamLeadApproval(request.id, decision),
      );
    } catch (updateError) {
      setApprovalError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the team request.",
      );
    } finally {
      setUpdatingApproval(false);
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (revokeStep === "confirm") {
        if (!revoking) setRevokeStep(null);
        return;
      }
      closeDetails();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDetails, revokeStep, revoking]);

  if (loading) {
    return (
      <div className="card loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading request details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <StatusBanner
        tone="error"
        message={error}
        actionLabel="Retry"
        onAction={() => void loadRequest()}
      />
    );
  }

  if (!request) {
    return (
      <section className="request-details-empty card" role="status">
        <h1>Request not found</h1>
        <p>
          This request may have been removed or belongs to a different request
          type.
        </p>
        <button type="button" className="btn-secondary" onClick={closeDetails}>
          Back to requests
        </button>
      </section>
    );
  }

  const titleByKind: Record<RequestKind, string> = {
    leave: "Leave Details",
    permission: "Permission Details",
    wfh: "WFH Details",
  };
  const summaryTitleByKind: Record<RequestKind, string> = {
    leave: "Request Summary",
    permission: "Permission Request Summary",
    wfh: "Work From Home Request Summary",
  };
  const descriptionTitleByKind: Record<RequestKind, string> = {
    leave: "Leave Description",
    permission: "Permission Description",
    wfh: "WFH Description",
  };
  // Own TL/HR requests and team requests raised by a TL/HR skip the TL stage.
  const isSingleStage =
    isSingleStageHrOwnRequest ||
    (isTeamRequest && isSingleStageRequest(request));
  const requesterRole = isTeamRequest
    ? getRequesterRole(request)
    : isTeamLeadOwnRequest
      ? "team-lead"
      : user.demoRole === "hr-manager" || isAdminReadOnly
        ? "hr-manager"
        : "hr-executive";
  // HR Manager's stage is just "Approval"; everyone else sees "HR".
  // Team requests (TL / employee) keep the real flow: ... -> HR.
  const isManagerApproval = hasHrWorkspace(user.demoRole) && !isTeamRequest;
  const hrStageLabel = isManagerApproval ? "Approval" : "HR";
  const hrManagerConfig = getDemoRoleConfig("hr-manager");
  const hrRoleWorkInfo = isAdminReadOnly
    ? HR_ROLE_WORK_INFO["hr-manager"]
    : user.demoRole
      ? HR_ROLE_WORK_INFO[user.demoRole]
      : undefined;
  const employeeName = isTeamLeadOwnRequest
    ? getDemoRoleConfig("team-lead").user.name
    : isHrOwnRequest
      ? isAdminReadOnly
        ? hrManagerConfig.user.name
        : user.name
      : request.employeeName;
  const employeeId = isTeamLeadOwnRequest
    ? getDemoRoleConfig("team-lead").user.id
    : isHrOwnRequest
      ? isAdminReadOnly
        ? hrManagerConfig.user.id
        : user.id
      : request.employeeId;
  const reportsToWithId = isTeamLeadOwnRequest
    ? "Gray Williams · ZeAI004"
    : isHrOwnRequest && hrRoleWorkInfo
      ? `${hrRoleWorkInfo.reportsTo} · ${!isAdminReadOnly && user.demoRole === "hr-executive" ? "ZeAI004" : "ZeAI000"}`
      : `${request.managerName} · ${request.managerId}`;
  // HR Manager and Super Admin views show the name only for HR Manager requests.
  const reportsTo =
    user.demoRole === "hr-manager" || (isAdminReadOnly && isHrOwnRequest)
      ? reportsToWithId.split(" · ")[0]
      : reportsToWithId;
  const hrApproval = isSingleStage
    ? getTeamLeadOwnRequestHrApproval(request)
    : request.hrApproval;
  const displayStatus = isSingleStage
    ? getTeamLeadOwnRequestHrApproval(request)
    : request.status;
  const showRevokeAction = canRevokeRequest(
    request,
    isTeamLead || isHrRole,
    isTeamRequest,
  );
  const revokeLabel =
    kind === "leave" ? "Leave" : kind === "permission" ? "Permission" : "WFH";
  const revokeKindWord = kind === "wfh" ? "WFH" : kind;
  const approvalStages: Array<{
    label: string;
    state: ApprovalState;
    reviewedOn?: string;
    requested?: boolean;
  }> = [
    {
      label: "Requested",
      state: "Approved",
      reviewedOn: request.requestedOn,
      requested: true,
    },
    ...(!isSingleStage
      ? [
          {
            label: "Team Lead",
            state: request.teamLeadApproval,
            reviewedOn: request.teamLeadReviewedOn,
          },
        ]
      : []),
    ...(kind === "permission" && !isSingleStage
      ? []
      : [
          {
            label: hrStageLabel,
            state: hrApproval,
            reviewedOn: request.hrReviewedOn,
          },
        ]),
  ];

  return (
    <div
      className="request-details-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeDetails();
      }}
    >
      <article
        className={`request-details-card request-details-card--${kind}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="request-details-card__header">
          <div className="request-details-card__heading">
            <span className="request-details-card__icon" aria-hidden="true">
              <ListMenuIcon />
            </span>
            <div>
              <h1 id="request-details-title">{titleByKind[kind]}</h1>
              <p className="request-details-card__subtitle">
                Submitted on {formatDate(request.requestedOn)}
              </p>
            </div>
          </div>
          <div className="request-details-card__header-actions">
            <span
              className={`request-status request-status--${displayStatus.toLowerCase()}`}
            >
              {displayStatus}
            </span>
            <button
              type="button"
              className="request-details-close"
              onClick={closeDetails}
              aria-label="Close request details"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <section
          className={`request-detail-summary request-detail-summary--${kind}`}
          aria-labelledby="request-summary-heading"
        >
          <h2 id="request-summary-heading">{summaryTitleByKind[kind]}</h2>
          {kind === "leave" && (
            <dl className="request-detail-summary__fields">
              <SummaryField
                label="Leave Title"
                value={request.title}
                className="request-detail-summary__field--full"
              />
              <SummaryField
                label="Employee Name"
                value={employeeName}
              />
              <SummaryField label="Employee ID" value={employeeId} />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField
                label="Leave Type"
                value={
                  request.leaveType &&
                  request.leaveType.trim().toUpperCase() !== "LOP"
                    ? `${request.leaveType} Leave`
                    : "—"
                }
              />
              <SummaryField
                label="Leave Duration"
                value={
                  request.leaveDuration === "half" ? "Half Day" : "Full Day"
                }
              />
              <SummaryField
                label="Total Duration"
                value={getLeaveTotalDuration(request)}
              />
              <SummaryField
                label="Start Date"
                value={formatDate(request.startDate)}
              />
              <SummaryField
                label="End Date"
                value={formatDate(request.endDate)}
              />
              <SummaryField
                label="Reports To"
                value={reportsTo}
              />
              <SummaryField
                label="Emergency / Alternative Contact"
                value={request.contactNumber}
              />
            </dl>
          )}
          {kind === "permission" && (
            <dl className="request-detail-summary__fields">
              <SummaryField
                label="Permission Title"
                value={request.title}
                className="request-detail-summary__field--full"
              />
              <SummaryField
                label="Employee Name"
                value={employeeName}
                className="request-detail-summary__field--full"
              />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField label="Employee ID" value={employeeId} />
              <SummaryField
                label="Start Time"
                value={formatRequestTime(request.startTime)}
              />
              <SummaryField
                label="End Time"
                value={formatRequestTime(request.endTime)}
              />
              <SummaryField
                label="Permission Date"
                value={formatDate(request.startDate)}
              />
              <SummaryField
                label="Requested Duration"
                value={request.hours ? `${request.hours} Hours` : "—"}
              />
              <SummaryField
                label="Reports To"
                value={reportsTo}
              />
              <SummaryField
                label="Emergency / Alternative Contact"
                value={request.contactNumber}
              />
            </dl>
          )}
          {kind === "wfh" && (
            <dl className="request-detail-summary__fields">
              <SummaryField
                label="WFH Title"
                value={request.title}
                className="request-detail-summary__field--full"
              />
              <SummaryField
                label="Employee Name"
                value={employeeName}
                className="request-detail-summary__field--full"
              />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField label="Employee ID" value={employeeId} />
              <SummaryField
                label="Start Date"
                value={formatDate(request.startDate)}
              />
              <SummaryField
                label="End Date"
                value={formatDate(request.endDate)}
              />
              <SummaryField
                label="Reports To"
                value={reportsTo}
              />
              <SummaryField
                label="Emergency / Alternative Contact"
                value={request.contactNumber}
              />
              {isTeamRequest && (
                <SummaryField
                  label="Consumed WFH"
                  value={`${request.consumedWfhDays ?? 0} ${
                    request.consumedWfhDays === 1 ? "day" : "days"
                  }`}
                />
              )}
            </dl>
          )}
        </section>

        <section
          className="request-detail-description"
          aria-labelledby="request-description-heading"
        >
          <h2 id="request-description-heading">
            {isTeamRequest && kind === "wfh"
              ? "Reason"
              : descriptionTitleByKind[kind]}
          </h2>
          <p>{request.description}</p>
        </section>

        <section
          className={`request-detail-approvals ${
            isSingleStage ? "request-detail-approvals--tl-own" : ""
          }`.trim()}
          aria-labelledby="approval-flow-heading"
        >
          <div className="request-detail-approvals__heading">
            <h2 id="approval-flow-heading">Approval Flow</h2>
            {kind !== "permission" && !isSingleStage && (
              <span>2-level approval</span>
            )}
          </div>
          <ol>
            {approvalStages.map((stage) => {
              const complete = stage.state === "Approved";
              const rejected = stage.state === "Rejected";
              const statusClass = approvalStateClass(stage.state);
              return (
                <li
                  className={`request-detail-approval ${statusClass}`}
                  key={stage.label}
                >
                  <span className="request-detail-approval__indicator">
                    {complete ? (
                      <CheckIcon />
                    ) : rejected ? (
                      "×"
                    ) : (
                      <span aria-hidden="true" />
                    )}
                  </span>
                  <div className="request-detail-approval__content">
                    <strong>{stage.label}</strong>
                    <span className="request-detail-approval__state">
                      {stage.requested
                        ? `${formatShortDate(request.requestedOn)}${request.requestedTime ? ` · ${formatRequestTime(request.requestedTime)}` : ""}`
                        : approvalStageText(stage.state, stage.reviewedOn)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="request-detail-approvals__message">
            {approvalFlowMessage(
              request,
              kind,
              isSingleStage,
              REQUESTER_ROLE_LABEL[requesterRole],
              isManagerApproval,
            )}
          </p>
        </section>
        {approvalError && <StatusBanner tone="error" message={approvalError} />}
        {!isAdminReadOnly &&
          isTeamRequest &&
          (isHrRole
            ? canHrReviewRequest(request)
            : request.teamLeadApproval === "Pending") && (
          <footer className="team-request-detail-actions">
            <button
              type="button"
              className="team-request-detail-actions__reject"
              disabled={updatingApproval}
              onClick={() => void updateTeamLeadApproval("Rejected")}
            >
              Reject
            </button>
            <button
              type="button"
              className="team-request-detail-actions__approve"
              disabled={updatingApproval}
              onClick={() => void updateTeamLeadApproval("Approved")}
            >
              Approve
            </button>
          </footer>
        )}
        {!isAdminReadOnly &&
          isHrOwnRequest &&
          user.demoRole === "hr-manager" &&
          displayStatus === "Pending" && (
            <footer className="team-request-detail-actions">
              <button
                type="button"
                className="team-request-detail-actions__approve"
                disabled={updatingApproval}
                onClick={() => void approveOwnRequest()}
              >
                Approve
              </button>
            </footer>
          )}
        {!isAdminReadOnly && showRevokeAction && (
          <footer className="team-request-detail-actions">
            <button
              type="button"
              className="team-request-detail-actions__reject"
              disabled={revoking}
              onClick={() => {
                setRevokeError(null);
                setRevokeStep("confirm");
              }}
            >
              Revoke
            </button>
          </footer>
        )}
      </article>
      {revokeStep === "confirm" && (
        <RequestConfirmationModal
          heading={`Confirm Revoke ${revokeLabel} Request`}
          question={`Are you sure you want to revoke this ${revokeKindWord} request?`}
          supportingText="Please review the details before proceeding."
          summaryFields={buildRequestSummaryFields(kind, request)}
          actionError={revokeError}
          submitting={revoking}
          onCancel={() => setRevokeStep(null)}
          onConfirm={() => void handleConfirmRevoke()}
        />
      )}
      {revokeStep === "submitted" && (
        <RequestSubmissionModal
          title={`${revokeLabel} request revoked`}
          description={`Your ${revokeKindWord} request has been revoked successfully.`}
          statusLabel="Revoked"
          onConfirm={closeDetails}
        />
      )}
    </div>
  );
}
