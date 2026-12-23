import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckIcon } from "@/assets/icons";
import { PageBackButton } from "@/components/common/PageBackButton";
import { ROUTES } from "@/constants/routes";
import { isSuperAdmin } from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  OffboardingTabs,
  type OffboardingTab,
} from "@/features/hrManager/offboarding/OffboardingTabs";
import { offboardingService } from "@/features/offboarding/services/offboardingService";
import type { TeamOffboardingRequest } from "@/features/offboarding/types/offboarding.types";
import {
  formatLongDate,
  getInitials,
} from "@/features/hrManager/offboarding/offboardingFormat";
import "@/features/offboarding/pages/OffboardingRequestPage.css";
import "./TeamOffboarding.css";

/** HR Manager: view one team member's offboarding request details. */
export function TeamOffboardingRequestPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const isAdminReadOnly = isSuperAdmin(user.demoRole);
  const { requestId = "" } = useParams();
  // undefined = still loading, null = not found.
  const [request, setRequest] = useState<TeamOffboardingRequest | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let active = true;
    offboardingService.getTeamRequest(requestId).then((data) => {
      if (active) setRequest(data);
    });
    return () => {
      active = false;
    };
  }, [requestId]);

  function goToList() {
    navigate(ROUTES.OFFBOARDING, { state: { tab: "team" } });
  }

  function handleTabChange(tab: OffboardingTab) {
    navigate(ROUTES.OFFBOARDING, { state: { tab } });
  }

  const statusModifier = request?.status.toLowerCase().replace(/\s+/g, "-") ?? "";
  const statusLabel = request?.status ?? "";

  return (
    <div className="offboarding-request-page">
      <header className="offboarding-request-heading">
        <PageBackButton onClick={goToList} />
        <div>
          <h1>Team Offboarding Request</h1>
          <p>Manage and review your team's offboarding request.</p>
        </div>
      </header>

      {!isAdminReadOnly && (
        <OffboardingTabs active="team" onChange={handleTabChange} />
      )}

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
                  className={`team-offboarding-preview-status team-offboarding-preview-status--${statusModifier}`}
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
        </>
      )}
    </div>
  );
}
