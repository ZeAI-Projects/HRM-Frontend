import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CheckIcon, CloseIcon, ListMenuIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
import { formatRequestTime } from "@/features/requests/utils/formatRequestTime";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import "./RequestDetailsPage.css";

interface RequestDetailsPageProps {
  kind: RequestKind;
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
): string {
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

export function RequestDetailsPage({ kind }: RequestDetailsPageProps) {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const requestOverride = (
    location.state as { requestOverride?: EmployeeRequest } | null
  )?.requestOverride;
  const [request, setRequest] = useState<EmployeeRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allRequests = await requestService.getRequests();
      const match =
        requestOverride ??
        allRequests.find((item) => item.id === requestId && item.kind === kind);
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
  }, [kind, requestId, requestOverride]);

  useEffect(() => {
    void loadRequest();
  }, [loadRequest]);

  const closeDetails = useCallback(() => {
    navigate(ROUTES_BY_KIND[kind]);
  }, [kind, navigate]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeDetails();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDetails]);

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
    wfh: "Work From Home Request Details",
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
    {
      label: "Team Lead",
      state: request.teamLeadApproval,
      reviewedOn: request.teamLeadReviewedOn,
    },
    ...(kind === "permission"
      ? []
      : [
          {
            label: "HR",
            state: request.hrApproval,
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
              className={`request-status request-status--${request.status.toLowerCase()}`}
            >
              {request.status}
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
                value={request.employeeName}
              />
              <SummaryField label="Employee ID" value={request.employeeId} />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField
                label="Leave Type"
                value={request.leaveType ? `${request.leaveType} Leave` : "—"}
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
                value={`${request.managerName} · ${request.managerId}`}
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
                value={request.employeeName}
                className="request-detail-summary__field--full"
              />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField label="Employee ID" value={request.employeeId} />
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
                value={`${request.managerName} · ${request.managerId}`}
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
                label="Request Title"
                value={request.title}
                className="request-detail-summary__field--full"
              />
              <SummaryField
                label="Employee Name"
                value={request.employeeName}
                className="request-detail-summary__field--full"
              />
              <SummaryField label="Project Name" value={request.projectName} />
              <SummaryField label="Employee ID" value={request.employeeId} />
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
                value={`${request.managerName} · ${request.managerId}`}
              />
              <SummaryField
                label="Emergency / Alternative Contact"
                value={request.contactNumber}
              />
            </dl>
          )}
        </section>

        <section
          className="request-detail-description"
          aria-labelledby="request-description-heading"
        >
          <h2 id="request-description-heading">
            {descriptionTitleByKind[kind]}
          </h2>
          <p>{request.description}</p>
        </section>

        <section
          className="request-detail-approvals"
          aria-labelledby="approval-flow-heading"
        >
          <div className="request-detail-approvals__heading">
            <h2 id="approval-flow-heading">Approval Flow</h2>
            {kind !== "permission" && <span>2-level approval</span>}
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
            {approvalFlowMessage(request, kind)}
          </p>
        </section>
      </article>
    </div>
  );
}
