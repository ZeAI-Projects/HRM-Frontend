import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckIcon } from "@/assets/icons";
import { PageBackButton } from "@/components/common/PageBackButton";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import {
  OffboardingTabs,
  type OffboardingTab,
} from "@/features/hrManager/offboarding/OffboardingTabs";
import { offboardingService } from "@/features/offboarding/services/offboardingService";
import type {
  TeamOffboardingDecision,
  TeamOffboardingRequest,
} from "@/features/offboarding/types/offboarding.types";
import {
  formatLongDate,
  getInitials,
} from "@/features/hrManager/offboarding/offboardingFormat";
import "@/features/offboarding/pages/OffboardingRequestPage.css";
import "./TeamOffboarding.css";

/** HR Manager: review one team member's offboarding request and approve or reject it. */
export function TeamOffboardingRequestPage() {
  const navigate = useNavigate();
  const { requestId = "" } = useParams();
  // undefined = still loading, null = not found.
  const [request, setRequest] = useState<TeamOffboardingRequest | null | undefined>(
    undefined,
  );
  const [responding, setResponding] = useState<TeamOffboardingDecision | null>(null);
  const [responded, setResponded] = useState<TeamOffboardingDecision | null>(null);
  const [error, setError] = useState<string | null>(null);
  const gotItRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    offboardingService.getTeamRequest(requestId).then((data) => {
      if (active) setRequest(data);
    });
    return () => {
      active = false;
    };
  }, [requestId]);

  useEffect(() => {
    if (!responded) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    gotItRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [responded]);

  function goToList() {
    navigate(ROUTES.OFFBOARDING, { state: { tab: "team" } });
  }

  function handleTabChange(tab: OffboardingTab) {
    navigate(ROUTES.OFFBOARDING, { state: { tab } });
  }

  async function respond(decision: TeamOffboardingDecision) {
    if (!request || responding) return;
    setResponding(decision);
    setError(null);
    try {
      const updated = await offboardingService.respondToTeamRequest(request.id, decision);
      setRequest(updated);
      setResponded(decision);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not record your response. Please try again.",
      );
    } finally {
      setResponding(null);
    }
  }

  const isPending = request?.status === "Pending";
  const statusLabel =
    request?.status === "Pending" ? "Pending HR Review" : request?.status;

  return (
    <div className="offboarding-request-page">
      <header className="offboarding-request-heading">
        <PageBackButton onClick={goToList} />
        <div>
          <h1>Team Offboarding Request</h1>
          <p>Manage and review your team's offboarding request.</p>
        </div>
      </header>

      <OffboardingTabs active="team" onChange={handleTabChange} />

      {request === undefined && (
        <p className="team-offboarding__empty">Loading request…</p>
      )}

      {request === null && (
        <section className="card team-offboarding-notfound">
          <h2>Request not found</h2>
          <p>This offboarding request does not exist or was removed.</p>
          <button type="button" className="btn-primary" onClick={goToList}>
            Back to Team Offboarding
          </button>
        </section>
      )}

      {request && (
        <>
          <section
            className="offboarding-employee-summary offboarding-employee-summary--team card"
            aria-label="Employee details"
          >
            <div className="offboarding-employee-summary__identity">
              <span className="offboarding-employee-summary__avatar">
                {getInitials(request.employeeName)}
              </span>
              <div>
                <strong>{request.employeeName}</strong>
                <small>Employee ID: {request.employeeId}</small>
              </div>
            </div>
            <div className="offboarding-employee-summary__item">
              <span>Domain</span>
              <strong>{request.domain}</strong>
              <span>Role</span>
              <strong>{request.role}</strong>
            </div>
            <div className="offboarding-employee-summary__item">
              <span>Reports To</span>
              <strong>{request.reportsTo}</strong>
              <span>Date of Joining</span>
              <strong>{formatLongDate(request.dateOfJoining)}</strong>
            </div>
          </section>

          <div className="offboarding-review-content">
            <section className="offboarding-review-details card">
              {error && <StatusBanner tone="error" message={error} />}
              <div className="offboarding-request-form__heading">
                <h2>View Off-boarding Request</h2>
                <p>View the resignation details submitted by the employee.</p>
              </div>
              <div className="offboarding-review-fields">
                <div className="offboarding-review-fields__wide">
                  <span>Reason for Resignation</span>
                  <strong>{request.reason}</strong>
                </div>
                <div className="offboarding-review-fields__wide">
                  <span>Detailed Comments / Additional Information</span>
                  <p>{request.comments}</p>
                </div>
              </div>
              <section
                className="offboarding-review-documents"
                aria-label="Supporting Documents"
              >
                <div className="offboarding-documents__heading">
                  <h3>Supporting Documents</h3>
                </div>
                <div className="offboarding-documents__list">
                  {request.documents.length === 0 && (
                    <p className="team-offboarding-nodocs">No documents attached.</p>
                  )}
                  {request.documents.map((document) => (
                    <article className="offboarding-document" key={document.name}>
                      <span className="offboarding-document__type">
                        {document.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "DOC"}
                      </span>
                      <span className="offboarding-document__details">
                        <strong>{document.name}</strong>
                        <small>{document.description}</small>
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            </section>

            <aside className="offboarding-request-preview card">
              <div className="offboarding-request-preview__heading">
                <span aria-hidden="true">
                  <CheckIcon />
                </span>
                <div>
                  <h2>Offboarding Request Preview</h2>
                  <p>Have a look at the offboarding request</p>
                </div>
              </div>
              <div className="offboarding-request-preview__status">
                <span>Submission status</span>
                <strong
                  className={`team-offboarding-preview-status team-offboarding-preview-status--${request.status.toLowerCase()}`}
                >
                  {statusLabel}
                </strong>
              </div>
              <section className="offboarding-request-preview__summary">
                <h3>Request Summary</h3>
                <div>
                  <span>Resignation date</span>
                  <strong>{formatLongDate(request.resignationDate)}</strong>
                </div>
                <div>
                  <span>Proposed last day</span>
                  <strong>{formatLongDate(request.proposedLastWorkingDay)}</strong>
                </div>
              </section>
            </aside>
          </div>

          <div className="team-offboarding-decision">
            <button
              type="button"
              className="team-offboarding-decision__reject"
              disabled={!isPending || responding !== null}
              onClick={() => respond("Rejected")}
            >
              {responding === "Rejected" ? "Rejecting…" : "Reject"}
            </button>
            <button
              type="button"
              className="team-offboarding-decision__approve"
              disabled={!isPending || responding !== null}
              onClick={() => respond("Approved")}
            >
              {responding === "Approved" ? "Approving…" : "Approve"}
            </button>
          </div>
        </>
      )}

      {responded && (
        <div className="offboarding-confirmation-overlay">
          <section
            className="offboarding-confirmation-dialog offboarding-confirmation-dialog--success"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-offboarding-response-title"
            aria-describedby="team-offboarding-response-description"
          >
            <span className="offboarding-confirmation-dialog__icon" aria-hidden="true">
              <CheckIcon />
            </span>
            <h2 id="team-offboarding-response-title">Offboarding response</h2>
            <p id="team-offboarding-response-description">
              Your response has been sent successfully.
              <br />
              The request is now marked as {responded.toLowerCase()} and the employee will be notified.
            </p>
            <div className="offboarding-confirmation-dialog__actions">
              <button
                ref={gotItRef}
                type="button"
                onClick={() => {
                  setResponded(null);
                  goToList();
                }}
              >
                Got it
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
