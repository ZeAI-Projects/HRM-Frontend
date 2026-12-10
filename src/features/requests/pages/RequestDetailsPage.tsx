import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "@/assets/icons";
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
    month: "long",
    year: "numeric",
  });
}

function ApprovalStatePill({ state }: { state: ApprovalState }) {
  return (
    <span
      className={`request-status request-status--${state.toLowerCase().replace(" ", "-")}`}
    >
      {state}
    </span>
  );
}

export function RequestDetailsPage({ kind }: RequestDetailsPageProps) {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState<EmployeeRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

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
          onClick={() => navigate(ROUTES_BY_KIND[kind])}
        >
          Back to requests
        </button>
      </section>
    );
  }

  return (
    <div className="request-details-page">
      <button
        type="button"
        className="request-details-back"
        onClick={() => navigate(ROUTES_BY_KIND[kind])}
      >
        <ArrowLeftIcon />
        Back to{" "}
        {kind === "leave"
          ? "Leaves"
          : kind === "permission"
            ? "Permissions"
            : "WFH"}
      </button>
      <article className="request-details-card card">
        <header className="request-details-card__header">
          <div>
            <div className="requests-page__eyebrow">
              {kind.toUpperCase()} REQUEST
            </div>
            <h1>{request.title}</h1>
            <p>Submitted on {formatDate(request.requestedOn)}</p>
          </div>
          <span
            className={`request-status request-status--${request.status.toLowerCase()}`}
          >
            {request.status}
          </span>
        </header>

        {actionError && (
          <StatusBanner
            tone="error"
            message={actionError}
            actionLabel="Retry"
            onAction={() => void handleCancel()}
          />
        )}

        <section
          className="request-detail-summary"
          aria-labelledby="request-summary-heading"
        >
          <h2 id="request-summary-heading">Request Summary</h2>
          <dl>
            <div>
              <dt>Employee name</dt>
              <dd>{request.employeeName}</dd>
            </div>
            <div>
              <dt>Employee ID</dt>
              <dd>{request.employeeId}</dd>
            </div>
            <div>
              <dt>Project name</dt>
              <dd>{request.projectName}</dd>
            </div>
            {kind === "leave" && (
              <div>
                <dt>Leave type</dt>
                <dd>{request.leaveType ?? "—"}</dd>
              </div>
            )}
            <div>
              <dt>Start date</dt>
              <dd>{formatDate(request.startDate)}</dd>
            </div>
            <div>
              <dt>End date</dt>
              <dd>{formatDate(request.endDate)}</dd>
            </div>
            {kind === "permission" && (
              <>
                <div>
                  <dt>Start time</dt>
                  <dd>{request.startTime ?? "—"}</dd>
                </div>
                <div>
                  <dt>End time</dt>
                  <dd>{request.endTime ?? "—"}</dd>
                </div>
                <div>
                  <dt>Requested duration</dt>
                  <dd>{request.hours ?? "—"} hours</dd>
                </div>
              </>
            )}
            {kind === "leave" && (
              <div>
                <dt>Duration</dt>
                <dd>
                  {request.leaveDuration === "half" ? "Half day" : "Full day"}
                </dd>
              </div>
            )}
            <div>
              <dt>Reports to</dt>
              <dd>
                {request.managerName} · {request.managerId}
              </dd>
            </div>
            <div>
              <dt>Emergency contact</dt>
              <dd>{request.contactNumber}</dd>
            </div>
          </dl>
        </section>

        <section
          className="request-detail-description"
          aria-labelledby="request-description-heading"
        >
          <h2 id="request-description-heading">Request Description</h2>
          <p>{request.description}</p>
        </section>

        <section
          className="request-detail-approvals"
          aria-labelledby="approval-status-heading"
        >
          <h2 id="approval-status-heading">Approval Status</h2>
          <ol>
            <li className="is-complete">
              <span>1</span>
              <div>
                <strong>Request submitted</strong>
                <small>{formatDate(request.requestedOn)}</small>
              </div>
            </li>
            <li
              className={
                request.teamLeadApproval === "Approved" ? "is-complete" : ""
              }
            >
              <span>2</span>
              <div>
                <strong>Team Lead · {request.managerName}</strong>
                <small>
                  <ApprovalStatePill state={request.teamLeadApproval} />
                </small>
              </div>
            </li>
            {kind !== "permission" && (
              <li
                className={
                  request.hrApproval === "Approved" ? "is-complete" : ""
                }
              >
                <span>3</span>
                <div>
                  <strong>HR Approval</strong>
                  <small>
                    <ApprovalStatePill state={request.hrApproval} />
                  </small>
                </div>
              </li>
            )}
          </ol>
        </section>

        <footer className="request-details-actions">
          {request.status === "Pending" && (
            <button
              type="button"
              className="btn-secondary request-cancel-btn"
              onClick={() => void handleCancel()}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel request"}
            </button>
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate(ROUTES_BY_KIND[kind])}
          >
            Done
          </button>
        </footer>
      </article>
    </div>
  );
}
