import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  PlusIcon,
} from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
import type {
  CreateRequestPayload,
  RequestDraft,
  RequestKind,
} from "@/features/requests/types/request.types";
import { getRequestValidationError } from "@/features/requests/validation/requestValidation";
import "./RequestFormPage.css";

interface RequestFormPageProps {
  kind: RequestKind;
}

const INITIAL_DRAFT: RequestDraft = {
  kind: "leave",
  title: "",
  description: "",
  projectName: "",
  startDate: "",
  endDate: "",
  contactNumber: "",
  leaveType: "",
  leaveDuration: "full",
  hours: "",
  startTime: "",
  endTime: "",
};

const FORM_DETAILS: Record<
  RequestKind,
  { title: string; caption: string; section: string }
> = {
  leave: {
    title: "Request Leave",
    caption: "Fill in the details below to submit your leave request",
    section: "Leave Application Details",
  },
  permission: {
    title: "Request Permission",
    caption: "Fill in the details below to submit your permission request",
    section: "Permission Application Details",
  },
  wfh: {
    title: "Request WFH",
    caption: "Fill in the details below to submit your WFH request",
    section: "Work From Home Request Details",
  },
};

function getListRoute(kind: RequestKind): string {
  if (kind === "leave") return ROUTES.LEAVES;
  if (kind === "permission") return ROUTES.PERMISSIONS;
  return ROUTES.WFH;
}

export function RequestFormPage({ kind }: RequestFormPageProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<RequestDraft>({ ...INITIAL_DRAFT, kind });
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "confirm" | "submitted">("form");
  const [submitting, setSubmitting] = useState(false);
  const details = FORM_DETAILS[kind];

  function updateDraft(field: keyof RequestDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = getRequestValidationError(draft);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setActionError(null);
    setStep("confirm");
  }

  async function handleSubmit() {
    const payload: CreateRequestPayload = {
      kind,
      title: draft.title.trim(),
      description: draft.description.trim(),
      projectName: draft.projectName,
      startDate: draft.startDate,
      endDate: draft.endDate,
      contactNumber: draft.contactNumber.trim(),
      ...(kind === "leave"
        ? { leaveType: draft.leaveType, leaveDuration: draft.leaveDuration }
        : {}),
      ...(kind === "permission"
        ? {
            hours: Number(draft.hours),
            startTime: draft.startTime,
            endTime: draft.endTime,
          }
        : {}),
    };

    setSubmitting(true);
    setActionError(null);
    try {
      await requestService.createRequest(payload);
      setStep("submitted");
    } catch (submitError) {
      setActionError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="request-form-page">
      <header className="request-form-heading">
        <button
          type="button"
          className="request-back-btn"
          onClick={() => navigate(getListRoute(kind))}
          aria-label={`Back to ${FORM_DETAILS[kind].title.replace("Request ", "")}`}
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{details.title}</h1>
          <p>{details.caption}</p>
        </div>
      </header>

      <section className="request-form-card card">
        <div className="request-form-card__header">
          <h2>{details.section}</h2>
          <p>Provide the details you want to submit for approval.</p>
        </div>

        <form onSubmit={handleReview} noValidate>
          <div className="request-form-layout">
            <div className="request-form-fields">
              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-employee">Employee Name</label>
                <input id="request-employee" value="John Doe" readOnly />
              </div>
              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-employee-id">Employee ID</label>
                <input id="request-employee-id" value="ZeAI001" readOnly />
              </div>

              {kind === "leave" && (
                <>
                  <div className="request-form-field">
                    <label htmlFor="request-leave-type">
                      Leave Type <span>*</span>
                    </label>
                    <select
                      id="request-leave-type"
                      value={draft.leaveType}
                      onChange={(event) =>
                        updateDraft("leaveType", event.target.value)
                      }
                      required
                    >
                      <option value="">Select leave type</option>
                      <option value="Casual">Casual Leave</option>
                      <option value="Sick">Sick Leave</option>
                      <option value="Earned">Earned Leave</option>
                      <option value="Marriage">Marriage Leave</option>
                      <option value="Paternity">Paternity Leave</option>
                      <option value="Maternity">Maternity Leave</option>
                      <option value="LOP">Loss of Pay</option>
                    </select>
                  </div>
                  <fieldset className="request-form-field request-duration">
                    <legend>
                      Leave Duration <span>*</span>
                    </legend>
                    <label>
                      <input
                        type="radio"
                        name="leave-duration"
                        value="full"
                        checked={draft.leaveDuration === "full"}
                        onChange={() => updateDraft("leaveDuration", "full")}
                      />
                      <span>Full day</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="leave-duration"
                        value="half"
                        checked={draft.leaveDuration === "half"}
                        onChange={() => updateDraft("leaveDuration", "half")}
                      />
                      <span>Half day</span>
                    </label>
                  </fieldset>
                </>
              )}

              {kind === "permission" && (
                <div className="request-form-field">
                  <label htmlFor="request-hours">
                    Permission Hours <span>*</span>
                  </label>
                  <input
                    id="request-hours"
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={draft.hours}
                    onChange={(event) =>
                      updateDraft("hours", event.target.value)
                    }
                    placeholder="Enter hours"
                    required
                  />
                </div>
              )}

              <div className="request-form-field">
                <label htmlFor="request-start-date">
                  {kind === "permission" ? "Permission Date" : "Start Date"}{" "}
                  <span>*</span>
                </label>
                <div className="request-date-input">
                  <input
                    id="request-start-date"
                    type="date"
                    value={draft.startDate}
                    onChange={(event) => {
                      const nextDate = event.target.value;
                      setDraft((current) => ({
                        ...current,
                        startDate: nextDate,
                        ...(kind === "permission" || current.endDate < nextDate
                          ? { endDate: nextDate }
                          : {}),
                      }));
                      setFormError(null);
                    }}
                    required
                  />
                  <CalendarIcon />
                </div>
              </div>
              {kind !== "permission" && (
                <div className="request-form-field">
                  <label htmlFor="request-end-date">
                    End Date <span>*</span>
                  </label>
                  <div className="request-date-input">
                    <input
                      id="request-end-date"
                      type="date"
                      min={draft.startDate || undefined}
                      value={draft.endDate}
                      onChange={(event) =>
                        updateDraft("endDate", event.target.value)
                      }
                      required
                    />
                    <CalendarIcon />
                  </div>
                </div>
              )}

              {kind === "permission" && (
                <>
                  <div className="request-form-field">
                    <label htmlFor="request-start-time">
                      Start Time <span>*</span>
                    </label>
                    <input
                      id="request-start-time"
                      type="time"
                      value={draft.startTime}
                      onChange={(event) =>
                        updateDraft("startTime", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="request-form-field">
                    <label htmlFor="request-end-time">
                      End Time <span>*</span>
                    </label>
                    <input
                      id="request-end-time"
                      type="time"
                      value={draft.endTime}
                      onChange={(event) =>
                        updateDraft("endTime", event.target.value)
                      }
                      required
                    />
                  </div>
                </>
              )}

              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-manager">Reports to</label>
                <input id="request-manager" value="Maya Chen" readOnly />
              </div>
              <div className="request-form-field">
                <label htmlFor="request-contact">
                  Emergency / Alternative Contact Number <span>*</span>
                </label>
                <input
                  id="request-contact"
                  type="tel"
                  value={draft.contactNumber}
                  onChange={(event) =>
                    updateDraft("contactNumber", event.target.value)
                  }
                  placeholder="Enter contact number"
                  required
                />
              </div>
              <div className="request-form-field">
                <label htmlFor="request-title">
                  {kind === "leave"
                    ? "Leave Title"
                    : kind === "permission"
                      ? "Permission Title"
                      : "WFH Title"}{" "}
                  <span>*</span>
                </label>
                <input
                  id="request-title"
                  value={draft.title}
                  onChange={(event) => updateDraft("title", event.target.value)}
                  placeholder="Enter request title"
                  maxLength={100}
                  required
                />
              </div>
              <div className="request-form-field">
                <label htmlFor="request-project">
                  Project Name <span>*</span>
                </label>
                <select
                  id="request-project"
                  value={draft.projectName}
                  onChange={(event) =>
                    updateDraft("projectName", event.target.value)
                  }
                  required
                >
                  <option value="">Select project</option>
                  <option value="Project Phoenix">Project Phoenix</option>
                  <option value="HR Operations">HR Operations</option>
                  <option value="Internal">Internal</option>
                </select>
              </div>
              <div className="request-form-field request-form-field--wide">
                <label htmlFor="request-description">
                  {kind === "leave"
                    ? "Leave Reason"
                    : kind === "permission"
                      ? "Permission Description"
                      : "WFH Reason"}{" "}
                  <span>*</span>
                </label>
                <textarea
                  id="request-description"
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft("description", event.target.value)
                  }
                  placeholder="Provide the reason for your request..."
                  maxLength={500}
                  rows={5}
                  required
                />
                <span className="request-character-count">
                  {draft.description.length} / 500
                </span>
              </div>
              {formError && (
                <div className="request-form-error" role="alert">
                  {formError}
                </div>
              )}
            </div>

            <aside className="request-form-aside">
              {kind === "leave" && (
                <section className="request-aside-card">
                  <h3>Leave Balance</h3>
                  <p>Your available balance by leave type</p>
                  <div className="request-aside-balance-grid">
                    {[
                      "Casual · 3 days",
                      "Sick · 2 days",
                      "Earned · 8 days",
                      "Marriage · 10 days",
                      "Paternity · 10 days",
                      "Maternity · 26 weeks",
                    ].map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </div>
                </section>
              )}
              {kind === "permission" && (
                <section className="request-aside-card">
                  <h3>Permission Balance</h3>
                  <p>Your available balance for Permission</p>
                  <div className="request-aside-stat">
                    <strong>5</strong>
                    <span>hours available this month</span>
                  </div>
                </section>
              )}
              {kind === "wfh" && (
                <section className="request-aside-card">
                  <h3>Work From Home</h3>
                  <p>Approved work from home requests</p>
                  <div className="request-aside-stat">
                    <strong>1</strong>
                    <span>day used this month</span>
                  </div>
                </section>
              )}
              <section className="request-aside-card request-approval-flow">
                <h3>Approval Flow</h3>
                <p>Your request moves to the next stage after approval.</p>
                <ol>
                  <li>
                    <span>1</span>
                    <strong>Requested</strong>
                    <small>Employee</small>
                  </li>
                  <li>
                    <span>2</span>
                    <strong>TL Approval</strong>
                    <small>Team Lead</small>
                  </li>
                  {kind !== "permission" && (
                    <li>
                      <span>3</span>
                      <strong>HR Approval</strong>
                      <small>Human Resources</small>
                    </li>
                  )}
                </ol>
              </section>
              <div className="request-reminder" role="note">
                Review your dates and request details before submitting.
              </div>
            </aside>
          </div>

          <div className="request-form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(getListRoute(kind))}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <PlusIcon />
              Review request
            </button>
          </div>
        </form>
      </section>

      {step !== "form" && (
        <div className="request-modal-backdrop">
          <section
            className="request-modal card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
          >
            {step === "confirm" ? (
              <>
                <span
                  className="request-modal__icon request-modal__icon--confirm"
                  aria-hidden="true"
                >
                  !
                </span>
                <h2 id="request-modal-title">
                  Confirm{" "}
                  {kind === "leave"
                    ? "Leave"
                    : kind === "permission"
                      ? "Permission"
                      : "WFH"}{" "}
                  Request
                </h2>
                <p>
                  Are you sure you want to submit this request? Please review
                  the details before proceeding.
                </p>
                <dl>
                  <div>
                    <dt>Request</dt>
                    <dd>{draft.title}</dd>
                  </div>
                  <div>
                    <dt>{kind === "leave" ? "Leave type" : "Dates"}</dt>
                    <dd>
                      {kind === "leave"
                        ? draft.leaveType
                        : `${draft.startDate} – ${draft.endDate}`}
                    </dd>
                  </div>
                  {kind === "leave" && (
                    <div>
                      <dt>Duration &amp; dates</dt>
                      <dd>
                        {draft.startDate} – {draft.endDate} ·{" "}
                        {draft.leaveDuration === "half"
                          ? "Half day"
                          : "Full day"}
                      </dd>
                    </div>
                  )}
                  {kind === "permission" && (
                    <div>
                      <dt>Time</dt>
                      <dd>
                        {draft.startTime} – {draft.endTime} · {draft.hours}{" "}
                        hours
                      </dd>
                    </div>
                  )}
                  {kind === "wfh" && (
                    <div>
                      <dt>Dates</dt>
                      <dd>
                        {draft.startDate} – {draft.endDate}
                      </dd>
                    </div>
                  )}
                </dl>
                {actionError && (
                  <StatusBanner
                    tone="error"
                    message={actionError}
                    actionLabel="Retry"
                    onAction={() => void handleSubmit()}
                  />
                )}
                <div className="request-modal__actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setStep("form")}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => void handleSubmit()}
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Confirm"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span
                  className="request-modal__icon request-modal__icon--success"
                  aria-hidden="true"
                >
                  <CheckIcon width={28} height={28} />
                </span>
                <h2 id="request-modal-title">
                  {kind === "leave"
                    ? "Leave request submitted"
                    : kind === "permission"
                      ? "Permission request submitted"
                      : "WFH request submitted"}
                </h2>
                <p>
                  Your request has been submitted successfully and is waiting
                  for Team Lead approval.
                </p>
                <div className="request-submitted-status">
                  <span aria-hidden="true" />
                  Status: Pending Team Lead approval
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate(getListRoute(kind))}
                >
                  Got it
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
