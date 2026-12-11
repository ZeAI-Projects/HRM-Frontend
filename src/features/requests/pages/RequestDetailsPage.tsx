import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CheckIcon, CloseIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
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

function formatTime(time?: string): string {
  if (!time) return "—";
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function RequestDetailsPage({ kind }: RequestDetailsPageProps) {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [request, setRequest] = useState<EmployeeRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [revokeDialog, setRevokeDialog] = useState<"confirm" | "success" | null>(
    null,
  );
  const revokeCancelButtonRef = useRef<HTMLButtonElement>(null);
  const revokeSuccessButtonRef = useRef<HTMLButtonElement>(null);
  const hasApproval = Boolean(
    request &&
      (request.teamLeadApproval === "Approved" ||
        request.hrApproval === "Approved"),
  );

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allRequests = await requestService.getRequests();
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
  }, [kind, requestId]);

  useEffect(() => {
    void loadRequest();
  }, [loadRequest]);

  async function handleCancel() {
    if (!request) return;
    setCancelling(true);
    setActionError(null);
    try {
      setRequest(await requestService.cancelRequest(request.id));
    } catch (cancelError) {
      setActionError(
        cancelError instanceof Error
          ? cancelError.message
          : "Could not cancel this request.",
      );
    } finally {
      setCancelling(false);
    }
  }

  async function handleConfirmRevoke() {
    if (!request || cancelling) return;
    setCancelling(true);
    setActionError(null);
    try {
      setRequest(await requestService.cancelRequest(request.id));
      setRevokeDialog("success");
    } catch (cancelError) {
      setRevokeDialog(null);
      setActionError(
        cancelError instanceof Error
          ? cancelError.message
          : "Could not revoke this request.",
      );
    } finally {
      setCancelling(false);
    }
  }

  const closeDetails = useCallback(() => {
    const backgroundLocation = (
      location.state as { backgroundLocation?: { pathname: string } } | null
    )?.backgroundLocation;
    navigate(backgroundLocation?.pathname ?? ROUTES_BY_KIND[kind]);
  }, [kind, location.state, navigate]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (revokeDialog) {
          setRevokeDialog(null);
        } else {
          closeDetails();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDetails, revokeDialog]);

  useEffect(() => {
    if (!revokeDialog) return;

    const previousOverflow = document.body.style.overflow;
    const returnFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    (
      revokeDialog === "confirm"
        ? revokeCancelButtonRef.current
        : revokeSuccessButtonRef.current
    )?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };
  }, [revokeDialog]);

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
        <button
          type="button"
          className="btn-secondary"
          onClick={closeDetails}
        >
          Back to requests
        </button>
      </section>
    );
  }

  const title =
    kind === "leave"
      ? "Leave Details"
      : kind === "permission"
        ? "Permission Request Details"
        : "Work From Home Request Details";
  const approvalStages: Array<{
    label: string;
    role: string;
    state: ApprovalState;
    reviewedOn?: string;
  }> = [
    {
      label: "Requested",
      role: "Employee",
      state: "Approved",
      reviewedOn: request.requestedOn,
    },
    {
      label: "TL Approval",
      role: "Level 1",
      state: request.teamLeadApproval,
      reviewedOn: request.teamLeadReviewedOn,
    },
    ...(kind === "permission"
      ? []
      : [
          {
            label: "HR Approval",
            role: "Level 2",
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
          <div>
            <p className="request-details-card__eyebrow">
              {kind === "leave"
                ? "LEAVE REQUEST"
                : kind === "permission"
                  ? "PERMISSION REQUEST"
                  : "WORK FROM HOME REQUEST"}
            </p>
            <h1 id="request-details-title">{title}</h1>
            <p className="request-details-card__subtitle">
              {request.title} · Submitted on {formatDate(request.requestedOn)}
              {request.requestedTime ? ` at ${formatTime(request.requestedTime)}` : ""}
            </p>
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

        {actionError && (
          <StatusBanner
            tone="error"
            message={actionError}
            actionLabel="Retry"
            onAction={() => void handleCancel()}
          />
        )}

        <section className="request-detail-summary" aria-labelledby="request-summary-heading">
          <h2 id="request-summary-heading">
            {kind === "leave"
              ? "Leave Summary"
              : kind === "permission"
                ? "Permission Summary"
                : "Work From Home Summary"}
          </h2>
          <dl>
            <div>
              <dt>Employee</dt>
              <dd>{request.employeeName} · {request.employeeId}</dd>
            </div>
            {kind === "leave" && (
              <div>
                <dt>Leave type</dt>
                <dd>{request.leaveType ?? "—"} Leave</dd>
              </div>
            )}
            <div>
              <dt>{kind === "permission" ? "Date" : "Start date"}</dt>
              <dd>{formatDate(request.startDate)}</dd>
            </div>
            {kind !== "permission" && (
              <div>
                <dt>End date</dt>
                <dd>{formatDate(request.endDate)}</dd>
              </div>
            )}
            {kind === "permission" && (
              <>
                <div>
                  <dt>Time</dt>
                  <dd>{formatTime(request.startTime)} – {formatTime(request.endTime)}</dd>
                </div>
                <div>
                  <dt>Duration</dt>
                  <dd>{request.hours ?? "—"} hours</dd>
                </div>
              </>
            )}
            {kind === "leave" && (
              <div>
                <dt>Duration</dt>
                <dd>{request.leaveDuration === "half" ? "Half day" : "Full day"}</dd>
              </div>
            )}
            <div>
              <dt>Project</dt>
              <dd>{request.projectName}</dd>
            </div>
            <div>
              <dt>Reports to</dt>
              <dd>{request.managerName} · {request.managerId}</dd>
            </div>
            {kind !== "permission" && (
              <div>
                <dt>Emergency contact</dt>
                <dd>{request.contactNumber}</dd>
              </div>
            )}
          </dl>
        </section>

        <section
          className="request-detail-description"
          aria-labelledby="request-description-heading"
        >
          <h2 id="request-description-heading">
            {kind === "wfh" ? "WFH Description" : "Request Description"}
          </h2>
          <p>{request.description}</p>
        </section>

        <section className="request-detail-approvals" aria-labelledby="approval-flow-heading">
          <h2 id="approval-flow-heading">Approval Flow</h2>
          <ol>
            {approvalStages.map((stage, index) => {
              const complete = stage.state === "Approved";
              const rejected = stage.state === "Rejected";
              return (
                <li
                  className={`${complete ? "is-complete" : ""} ${rejected ? "is-rejected" : ""}`}
                  key={stage.label}
                >
                  <span className="request-detail-approval__indicator">{index + 1}</span>
                  <div className="request-detail-approval__content">
                    <strong>{stage.label}</strong>
                    <small>{stage.role}</small>
                    <span className="request-detail-approval__state">
                      {index === 0
                        ? formatDate(stage.reviewedOn ?? request.requestedOn)
                        : stage.state}
                    </span>
                    {stage.reviewedOn && index > 0 && (
                      <span className="request-detail-approval__date">
                        {formatDate(stage.reviewedOn)}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <footer className="request-details-actions">
          {hasApproval ? (
            <button
              type="button"
              className="btn-secondary request-revoke-btn"
              onClick={() => setRevokeDialog("confirm")}
              disabled={cancelling || request.status === "Cancelled"}
            >
              {cancelling ? "Revoking..." : "Revoke"}
            </button>
          ) : request.status === "Pending" ? (
            <button
              type="button"
              className="btn-secondary request-cancel-btn"
              onClick={() => void handleCancel()}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel request"}
            </button>
          ) : null}
        </footer>
      </article>
      {revokeDialog && (
        <div
          className="request-revoke-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !cancelling) {
              setRevokeDialog(null);
            }
          }}
        >
          <section
            className={`request-revoke-confirmation-dialog ${
              revokeDialog === "success"
                ? "request-revoke-confirmation-dialog--success"
                : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-revoke-confirmation-title"
            aria-describedby="request-revoke-confirmation-description"
          >
            <span
              className="request-revoke-confirmation-dialog__icon"
              aria-hidden="true"
            >
              {revokeDialog === "success" ? <CheckIcon /> : <span>!</span>}
            </span>
            <h2 id="request-revoke-confirmation-title">
              {revokeDialog === "confirm"
                ? "Confirm Revoke Request"
                : "Request Revoked"}
            </h2>
            <p id="request-revoke-confirmation-description">
              {revokeDialog === "confirm"
                ? `Are you sure you want to revoke “${request.title}”? This request will no longer be processed.`
                : "Your request has been revoked successfully."}
            </p>
            {revokeDialog === "confirm" && (
              <div className="request-revoke-confirmation-dialog__summary">
                <h3>Request Summary</h3>
                <div>
                  <span>
                    {kind === "permission"
                      ? "Requested date"
                      : "Requested dates"}
                  </span>
                  <strong>
                    {formatDate(request.startDate)}
                    {request.endDate !== request.startDate
                      ? ` – ${formatDate(request.endDate)}`
                      : ""}
                  </strong>
                </div>
              </div>
            )}
            <div className="request-revoke-confirmation-dialog__actions">
              {revokeDialog === "confirm" ? (
                <>
                  <button
                    ref={revokeCancelButtonRef}
                    type="button"
                    onClick={() => setRevokeDialog(null)}
                    disabled={cancelling}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmRevoke()}
                    disabled={cancelling}
                  >
                    {cancelling ? "Revoking..." : "Confirm"}
                  </button>
                </>
              ) : (
                <button
                  ref={revokeSuccessButtonRef}
                  type="button"
                  onClick={() => setRevokeDialog(null)}
                >
                  Got it
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
