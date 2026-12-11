import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  PlusIcon,
  UserIcon,
} from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
import type {
  CreateRequestPayload,
  EmployeeRequest,
  RequestDraft,
  RequestKind,
} from "@/features/requests/types/request.types";
import {
  getRequestValidationErrors,
  type RequestFieldErrors,
} from "@/features/requests/validation/requestValidation";
import {
  LEAVE_BALANCES,
  LEAVE_TITLE_OPTIONS,
  PERMISSION_BALANCE_SUMMARY,
  PERMISSION_TIME_OPTIONS,
  PERMISSION_TITLE_OPTIONS,
  PROJECT_OPTIONS,
} from "@/features/requests/mockData";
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

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span className="request-field-error" id={id} role="alert">
      {message}
    </span>
  );
}

export function RequestFormPage({ kind }: RequestFormPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const editingRequest =
    (location.state as { request?: EmployeeRequest } | null)?.request ?? null;
  const [draft, setDraft] = useState<RequestDraft>(
    editingRequest
      ? {
          ...INITIAL_DRAFT,
          kind,
          title: editingRequest.title,
          description: editingRequest.description,
          projectName: editingRequest.projectName,
          startDate: editingRequest.startDate,
          endDate: editingRequest.endDate,
          contactNumber: editingRequest.contactNumber,
        }
      : { ...INITIAL_DRAFT, kind },
  );
  const [fieldErrors, setFieldErrors] = useState<RequestFieldErrors>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "confirm" | "submitted">("form");
  const [submitting, setSubmitting] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const submissionInFlight = useRef(false);
  const details = FORM_DETAILS[kind];
  const isDirty = Boolean(
    draft.title ||
    draft.description ||
    draft.projectName ||
    draft.startDate ||
    draft.endDate ||
    draft.contactNumber ||
    draft.leaveType ||
    draft.hours ||
    draft.startTime ||
    draft.endTime ||
    draft.leaveDuration !== "full",
  );

  function requestLeaveNavigation() {
    if (isDirty) setDiscardOpen(true);
    else navigate(getListRoute(kind));
  }

  function updateDraft(field: keyof RequestDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = getRequestValidationErrors(draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setActionError(null);
    setStep("confirm");
  }

  async function handleSubmit() {
    if (submissionInFlight.current || submitting) return;
    submissionInFlight.current = true;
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
      submissionInFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`request-form-page ${
        kind === "leave"
          ? "request-form-page--leave"
          : kind === "permission"
            ? "request-form-page--permission"
            : "request-form-page--wfh"
      }`}
    >
      <header
        className={`request-form-heading ${
          kind === "leave"
            ? "request-form-heading--leave"
            : kind === "permission"
              ? "request-form-heading--permission"
              : ""
        }`}
      >
        <button
          type="button"
          className="request-back-btn"
          onClick={requestLeaveNavigation}
          aria-label={`Back to ${FORM_DETAILS[kind].title.replace("Request ", "")}`}
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{details.title}</h1>
          <p>{details.caption}</p>
        </div>
      </header>

      <section
        className={`request-form-card card ${
          kind === "leave"
            ? "request-form-card--leave"
            : kind === "permission"
              ? "request-form-card--permission"
              : ""
        }`}
      >
        <div className="request-form-card__header">
          <h2>{details.section}</h2>
          <p>
            {kind === "leave"
              ? "Provide the leave details you want to submit for approval"
              : "Provide the details you want to submit for approval."}
          </p>
        </div>

        <form onSubmit={handleReview} noValidate>
          <div
            className={`request-form-layout ${
              kind === "leave"
                ? "request-form-layout--leave"
                : kind === "permission"
                  ? "request-form-layout--permission"
                  : ""
            }`}
          >
            <div className="request-form-fields">
              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-employee">Employee Name</label>
                <div className="request-input-with-icon">
                  <UserIcon />
                  <input id="request-employee" value="John Doe" readOnly />
                </div>
              </div>
              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-employee-id">Employee ID</label>
                <div className="request-input-with-icon">
                  <UserIcon />
                  <input id="request-employee-id" value="ZeAI001" readOnly />
                </div>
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
                      aria-invalid={Boolean(fieldErrors.leaveType)}
                      aria-describedby={
                        fieldErrors.leaveType ? "leave-type-error" : undefined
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
                    </select>
                    <FieldError
                      id="leave-type-error"
                      message={fieldErrors.leaveType}
                    />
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
                        onChange={() => {
                          updateDraft("leaveDuration", "full");
                          if (
                            draft.endDate &&
                            draft.startDate &&
                            draft.endDate < draft.startDate
                          ) {
                            updateDraft("endDate", draft.startDate);
                          }
                        }}
                      />
                      <span>Full day</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="leave-duration"
                        value="half"
                        checked={draft.leaveDuration === "half"}
                        onChange={() => {
                          updateDraft("leaveDuration", "half");
                          if (draft.startDate)
                            updateDraft("endDate", draft.startDate);
                        }}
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
                    min="0.25"
                    step="0.25"
                    value={draft.hours}
                    onChange={(event) =>
                      updateDraft("hours", event.target.value)
                    }
                    placeholder="Enter hours for permission"
                    aria-invalid={Boolean(fieldErrors.hours)}
                    aria-describedby={
                      fieldErrors.hours ? "hours-error" : undefined
                    }
                    required
                  />
                  <FieldError id="hours-error" message={fieldErrors.hours} />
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
                    aria-invalid={Boolean(fieldErrors.startDate)}
                    aria-describedby={
                      fieldErrors.startDate ? "start-date-error" : undefined
                    }
                    onChange={(event) => {
                      const nextDate = event.target.value;
                      setDraft((current) => ({
                        ...current,
                        startDate: nextDate,
                        ...(kind === "permission" ||
                        (kind === "leave" &&
                          current.leaveDuration === "half") ||
                        current.endDate < nextDate
                          ? { endDate: nextDate }
                          : {}),
                      }));
                      setFieldErrors((current) => ({
                        ...current,
                        startDate: undefined,
                        endDate: undefined,
                      }));
                    }}
                    required
                  />
                  <CalendarIcon />
                </div>
                <FieldError
                  id="start-date-error"
                  message={fieldErrors.startDate}
                />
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
                      max={
                        kind === "leave" && draft.leaveDuration === "half"
                          ? draft.startDate || undefined
                          : undefined
                      }
                      value={draft.endDate}
                      onChange={(event) =>
                        updateDraft("endDate", event.target.value)
                      }
                      aria-invalid={Boolean(fieldErrors.endDate)}
                      aria-describedby={
                        fieldErrors.endDate ? "end-date-error" : undefined
                      }
                      required
                    />
                    <CalendarIcon />
                  </div>
                  <FieldError
                    id="end-date-error"
                    message={fieldErrors.endDate}
                  />
                </div>
              )}

              {kind === "permission" && (
                <>
                  <div className="request-form-field">
                    <label htmlFor="request-start-time">
                      Start Time <span>*</span>
                    </label>
                    <select
                      id="request-start-time"
                      value={draft.startTime}
                      onChange={(event) =>
                        updateDraft("startTime", event.target.value)
                      }
                      aria-invalid={Boolean(fieldErrors.startTime)}
                      aria-describedby={
                        fieldErrors.startTime ? "start-time-error" : undefined
                      }
                      required
                    >
                      <option value="">Select start time</option>
                      {PERMISSION_TIME_OPTIONS.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                    <FieldError
                      id="start-time-error"
                      message={fieldErrors.startTime}
                    />
                  </div>
                  <div className="request-form-field">
                    <label htmlFor="request-end-time">
                      End Time <span>*</span>
                    </label>
                    <select
                      id="request-end-time"
                      value={draft.endTime}
                      onChange={(event) =>
                        updateDraft("endTime", event.target.value)
                      }
                      aria-invalid={Boolean(fieldErrors.endTime)}
                      aria-describedby={
                        fieldErrors.endTime ? "end-time-error" : undefined
                      }
                      required
                    >
                      <option value="">Select end time</option>
                      {PERMISSION_TIME_OPTIONS.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                    <FieldError
                      id="end-time-error"
                      message={fieldErrors.endTime}
                    />
                  </div>
                </>
              )}

              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-manager">Reports to</label>
                <div className="request-input-with-icon">
                  <UserIcon />
                  <input id="request-manager" value="Maya Chen" readOnly />
                </div>
              </div>
              <div className="request-form-field">
                <label htmlFor="request-contact">
                  Emergency / Alternative Contact Number <span>*</span>
                </label>
                <div className="request-input-with-icon">
                  <svg
                    className="request-input-phone-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 4h3l2 5-2 1.5a15 15 0 0 0 5.5 5.5L15 14l5 2v3c0 1-1 2-2 2C10 20 4 14 3 6c0-1 1-2 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <input
                    id="request-contact"
                    type="tel"
                    value={draft.contactNumber}
                    onChange={(event) =>
                      updateDraft("contactNumber", event.target.value)
                    }
                    placeholder="Enter contact number"
                    aria-invalid={Boolean(fieldErrors.contactNumber)}
                    aria-describedby={
                      fieldErrors.contactNumber ? "contact-error" : undefined
                    }
                    required
                  />
                </div>
                <FieldError
                  id="contact-error"
                  message={fieldErrors.contactNumber}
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
                {kind === "leave" ? (
                  <select
                    id="request-title"
                    value={draft.title}
                    onChange={(event) =>
                      updateDraft("title", event.target.value)
                    }
                    aria-invalid={Boolean(fieldErrors.title)}
                    aria-describedby={
                      fieldErrors.title ? "title-error" : undefined
                    }
                    required
                  >
                    <option value="">Enter request title</option>
                    {LEAVE_TITLE_OPTIONS.map((title) => (
                      <option key={title} value={title}>
                        {title}
                      </option>
                    ))}
                  </select>
                ) : kind === "permission" ? (
                  <select
                    id="request-title"
                    value={draft.title}
                    onChange={(event) =>
                      updateDraft("title", event.target.value)
                    }
                    aria-invalid={Boolean(fieldErrors.title)}
                    aria-describedby={
                      fieldErrors.title ? "title-error" : undefined
                    }
                    required
                  >
                    <option value="">Enter request title</option>
                    {PERMISSION_TITLE_OPTIONS.map((title) => (
                      <option key={title} value={title}>
                        {title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="request-title"
                    value={draft.title}
                    onChange={(event) =>
                      updateDraft("title", event.target.value)
                    }
                    placeholder="Enter request title"
                    maxLength={100}
                    required
                  />
                )}
                <FieldError id="title-error" message={fieldErrors.title} />
              </div>
              <div className="request-form-field">
                <label htmlFor="request-project">
                  Project Name <span>*</span>
                </label>
                <div className="request-input-with-icon request-input-with-icon--select">
                  <svg
                    className="request-input-project-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <select
                    id="request-project"
                    value={draft.projectName}
                    onChange={(event) =>
                      updateDraft("projectName", event.target.value)
                    }
                    aria-invalid={Boolean(fieldErrors.projectName)}
                    aria-describedby={
                      fieldErrors.projectName ? "project-error" : undefined
                    }
                    required
                  >
                    <option value="">Select project</option>
                    {PROJECT_OPTIONS.map((project) => (
                      <option key={project} value={project}>
                        {project}
                      </option>
                    ))}
                  </select>
                </div>
                <FieldError
                  id="project-error"
                  message={fieldErrors.projectName}
                />
              </div>
              <div className="request-form-field request-form-field--wide">
                <label htmlFor="request-description">
                  {kind === "leave"
                    ? "Leave Reason"
                    : kind === "permission"
                      ? "Permission Reason"
                      : "WFH Reason"}{" "}
                  <span>*</span>
                </label>
                <div className="request-textarea-wrap">
                  <svg
                    className="request-input-document-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 3h8l5 5v13H6V3Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14 3v5h5M9 12h7M9 16h7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <textarea
                    id="request-description"
                    value={draft.description}
                    onChange={(event) =>
                      updateDraft("description", event.target.value)
                    }
                    placeholder={
                      kind === "leave"
                        ? "Provide the reason for your leave request..."
                        : kind === "permission"
                          ? "Provide the reason for your permission request..."
                          : "Provide the reason for your request..."
                    }
                    maxLength={500}
                    rows={5}
                    aria-invalid={Boolean(fieldErrors.description)}
                    aria-describedby={
                      fieldErrors.description ? "description-error" : undefined
                    }
                    required
                  />
                </div>
                <span className="request-character-count">
                  {draft.description.length} / 500
                </span>
                <FieldError
                  id="description-error"
                  message={fieldErrors.description}
                />
              </div>
            </div>

            <aside
              className={`request-form-aside ${
                kind === "wfh" ? "request-form-aside--wfh" : ""
              }`}
            >
              {kind === "leave" && (
                <section className="request-aside-card leave-balance-panel">
                  <h3>Leave Balance</h3>
                  <p>Your available balance by leave type</p>
                  <div className="request-aside-balance-grid">
                    {LEAVE_BALANCES.map((balance) => (
                      <article className="leave-balance-card" key={balance.id}>
                        <span
                          className="leave-balance-card__icon"
                          aria-hidden="true"
                        >
                          ≡
                        </span>
                        <div className="leave-balance-card__content">
                          <strong>{balance.name}</strong>
                          {balance.note && <small>{balance.note}</small>}
                          <span className="leave-balance-card__caption">
                            Available balance
                          </span>
                          <div className="leave-balance-card__amount">
                            <b>{balance.amount}</b>
                            <span>{balance.unit}</span>
                          </div>
                          <div className="leave-balance-card__meta">
                            <span>
                              Carry Forward: <b>{balance.carryForward}</b>
                            </span>
                            <span>
                              Encashment: <b>{balance.encashment}</b>
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {kind === "permission" && (
                <section
                  className="permission-balance-panel"
                  aria-label="Permission balance summary"
                >
                  <h3>Permission Balance</h3>
                  <p>Your available balance for Permission</p>
                  <div className="permission-balance-sections">
                    <article className="permission-balance-section permission-balance-section--available">
                      <span
                        className="permission-balance-section__icon"
                        aria-hidden="true"
                      >
                        <ClockIcon />
                      </span>
                      <div>
                        <strong>Available hours</strong>
                        <small>Permission balance</small>
                      </div>
                      <b>
                        {PERMISSION_BALANCE_SUMMARY.available}
                        <span>Hours</span>
                      </b>
                    </article>
                    <article className="permission-balance-section permission-balance-section--consumed">
                      <span
                        className="permission-balance-section__icon"
                        aria-hidden="true"
                      >
                        <CalendarIcon />
                      </span>
                      <div>
                        <strong>Consumed hours</strong>
                        <small>Permission used</small>
                      </div>
                      <b>
                        {PERMISSION_BALANCE_SUMMARY.used}
                        <span>Hours</span>
                      </b>
                    </article>
                  </div>
                </section>
              )}
              {kind === "wfh" && (
                <section
                  className="request-aside-card request-wfh-consumed"
                  aria-label="Consumed WFH"
                >
                  <h3>Consumed WFH</h3>
                  <p>Your used WFH Days</p>
                  <article className="request-wfh-consumed__summary">
                    <span
                      className="request-wfh-consumed__icon"
                      aria-hidden="true"
                    >
                      <PlusIcon />
                    </span>
                    <span className="request-wfh-consumed__details">
                      <strong>Consumed WFH</strong>
                      <small>WFH used</small>
                    </span>
                    <span className="request-wfh-consumed__amount">
                      <strong>1</strong>
                      <small>Days</small>
                    </span>
                  </article>
                </section>
              )}
              <section className="request-aside-card request-approval-flow">
                <h3>Approval Flow</h3>
                <p>
                  Your request follows this approval sequence
                  {kind === "wfh" ? "." : ""}
                </p>
                <ol>
                  <li>
                    <span>1</span>
                    <strong>Requested</strong>
                    <small>Employee</small>
                  </li>
                  <li>
                    <span>2</span>
                    <strong>TL Approval</strong>
                    <small>Level 1</small>
                  </li>
                  <li>
                    <span>3</span>
                    <strong>HR Approval</strong>
                    <small>Level 2</small>
                  </li>
                </ol>
                <small className="request-approval-flow__note">
                  The request moves to the next stage after approval.
                </small>
              </section>
              <div
                className={`request-reminder ${
                  kind === "wfh" ? "request-reminder--wfh" : ""
                }`}
                role="note"
              >
                {kind === "wfh" ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M12 11v5m0-8h.01"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>
                      Please review your dates and WFH title before submitting
                      the request.
                    </span>
                  </>
                ) : (
                  <>
                    <ClockIcon />
                    <span>
                      <strong>Please review your dates and leave type</strong>
                      <small>before submitting the request.</small>
                    </span>
                  </>
                )}
              </div>
            </aside>
          </div>

          <div className="request-form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={requestLeaveNavigation}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              Apply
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

      {discardOpen && (
        <div className="request-modal-backdrop">
          <section
            className="request-modal card request-discard-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="discard-request-title"
          >
            <h2 id="discard-request-title">Discard changes?</h2>
            <p>
              Your request has unsaved changes. Are you sure you want to leave?
            </p>
            <div className="request-modal__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDiscardOpen(false)}
              >
                Keep editing
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate(getListRoute(kind))}
              >
                Discard
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
