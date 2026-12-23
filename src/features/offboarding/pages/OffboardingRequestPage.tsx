import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarIcon, CheckIcon, PlusIcon } from "@/assets/icons";
import { DatePickerCalendar } from "@/components/common/DatePickerCalendar";
import { StatusBanner } from "@/components/common/StatusBanner";
import { PageBackButton } from "@/components/common/PageBackButton";
import { ROUTES } from "@/constants/routes";
import {
  getDashboardRouteForRole,
  HR_ROLE_WORK_INFO,
} from "@/features/authentication/roles";
import { MOCK_TEAM_DIRECTORY } from "@/features/teamLead/data/mockTeamLeadData";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { offboardingService } from "@/features/offboarding/services/offboardingService";
import {
  OFFBOARDING_DOCUMENTS,
  OFFBOARDING_FORM_DEFAULTS,
  OFFBOARDING_REASON_OPTIONS,
} from "@/features/offboarding/mockData";
import type { OffboardingRequestReceipt } from "@/features/offboarding/types/offboarding.types";
import type {
  OffboardingDocument,
  OffboardingFormValues,
} from "@/features/offboarding/mockData";
import "./OffboardingRequestPage.css";

function formatLongDate(value: string): string {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function addTwoMonths(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);
  const targetMonthStart = new Date(year, monthIndex + 2, 1);
  const daysInTargetMonth = new Date(
    targetMonthStart.getFullYear(),
    targetMonthStart.getMonth() + 1,
    0,
  ).getDate();
  const clampedDay = Math.min(day, daysInTargetMonth);
  const mm = String(targetMonthStart.getMonth() + 1).padStart(2, "0");
  const dd = String(clampedDay).padStart(2, "0");
  return `${targetMonthStart.getFullYear()}-${mm}-${dd}`;
}

type OffboardingPageMode = "form" | "preview";
type OffboardingDialog =
  | "submit-confirmation"
  | "discard-confirmation"
  | "submitted"
  | "revoke-confirmation"
  | "revoked"
  | null;

type OffboardingFieldErrors = Partial<
  Record<
    "resignationDate" | "proposedLastWorkingDay" | "reason" | "comments" | "confirmed",
    string
  >
>;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span className="offboarding-field-error" id={id} role="alert">
      {message}
    </span>
  );
}

export function OffboardingRequestPage({ tabs }: { tabs?: ReactNode } = {}) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const isTeamLead = user.demoRole === "team-lead";
  const hrWork = HR_ROLE_WORK_INFO[user.demoRole];
  const linkedState = location.state as {
    memberId?: string;
    fromTeamDirectory?: boolean;
  } | null;
  const targetMember =
    isTeamLead && linkedState?.memberId
      ? MOCK_TEAM_DIRECTORY.find(
          (member) =>
            member.id.toLowerCase() === linkedState.memberId?.toLowerCase(),
        ) ?? null
      : null;
  const backRoute =
    targetMember && linkedState?.fromTeamDirectory
      ? ROUTES.TEAM_LEAD_DIRECTORY
      : getDashboardRouteForRole(user.demoRole);
  const subjectInitials = targetMember?.initials ?? user.initials;
  const subjectName = targetMember?.name ?? user.name;
  const subjectId = targetMember?.id ?? user.id;
  const subjectDomain =
    targetMember?.profile.identity.domain ??
    hrWork?.domain ??
    "Resource & Development";
  const subjectRole =
    targetMember?.designation ?? hrWork?.designation ?? user.role;
  const subjectReportsTo = targetMember
    ? targetMember.profile.identity.manager === "Maya Chen"
      ? "Maya Chen - ZeAI002"
      : targetMember.profile.identity.manager
    : hrWork
      ? hrWork.reportsTo
      : isTeamLead
        ? "Gray Williams - ZeAI004"
        : "Maya Chen";
  const subjectJoinedDate =
    targetMember?.profile.identity.joinedDate ?? "02 November 2026";
  const [pageMode, setPageMode] = useState<OffboardingPageMode>("form");
  const [values, setValues] = useState<OffboardingFormValues>({
    ...OFFBOARDING_FORM_DEFAULTS,
  });
  const [documents, setDocuments] = useState<OffboardingDocument[]>([
    ...OFFBOARDING_DOCUMENTS,
  ]);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<OffboardingFieldErrors>({});
  const [dialog, setDialog] = useState<OffboardingDialog>(null);
  const [request, setRequest] = useState<OffboardingRequestReceipt | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [openDateCalendar, setOpenDateCalendar] = useState<
    "resignation" | "lastWorkingDay" | null
  >(null);
  const cancelConfirmationButtonRef = useRef<HTMLButtonElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const successButtonRef = useRef<HTMLButtonElement>(null);
  const resignationDateTriggerRef = useRef<HTMLButtonElement>(null);
  const lastWorkingDayTriggerRef = useRef<HTMLButtonElement>(null);
  const isDirty =
    JSON.stringify(values) !== JSON.stringify(OFFBOARDING_FORM_DEFAULTS) ||
    JSON.stringify(documents) !== JSON.stringify(OFFBOARDING_DOCUMENTS);

  const handleRevokedDismiss = useCallback(() => {
    setDialog(null);
    setOpenDateCalendar(null);
    setValues({ ...OFFBOARDING_FORM_DEFAULTS });
    setDocuments([...OFFBOARDING_DOCUMENTS]);
    setRequest(null);
    setSubmissionError(null);
    setFieldErrors({});
    setPageMode("form");
  }, []);

  useEffect(() => {
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    const returnFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    (
      cancelConfirmationButtonRef.current ??
      successButtonRef.current ??
      submitButtonRef.current
    )?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (dialog === "revoked") {
          handleRevokedDismiss();
        } else {
          setDialog(null);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      returnFocus?.focus();
    };
  }, [dialog, handleRevokedDismiss]);

  function updateValue<K extends keyof OffboardingFormValues>(
    key: K,
    value: OffboardingFormValues[K],
  ) {
    if (key === "resignationDate") {
      const nextLastWorkingDay = addTwoMonths(String(value));
      setValues((current) => ({
        ...current,
        resignationDate: String(value),
        proposedLastWorkingDay: nextLastWorkingDay,
      }));
      setFieldErrors((current) => {
        if (!current.resignationDate && !current.proposedLastWorkingDay) {
          return current;
        }
        const next = { ...current };
        delete next.resignationDate;
        if (nextLastWorkingDay) {
          delete next.proposedLastWorkingDay;
        }
        return next;
      });
      return;
    }

    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key as keyof OffboardingFieldErrors]) return current;
      const next = { ...current };
      delete next[key as keyof OffboardingFieldErrors];
      return next;
    });
  }

  function validateForm(): OffboardingFieldErrors {
    const errors: OffboardingFieldErrors = {};
    if (!values.resignationDate) {
      errors.resignationDate = "Select a resignation date.";
    }
    if (!values.proposedLastWorkingDay) {
      errors.proposedLastWorkingDay = "Select a proposed last working day.";
    } else if (
      values.resignationDate &&
      values.proposedLastWorkingDay < values.resignationDate
    ) {
      errors.proposedLastWorkingDay =
        "Last working day cannot be before the resignation date.";
    }
    if (!values.reason) errors.reason = "Select a reason for resignation.";
    if (!values.comments.trim()) {
      errors.comments = "Enter detailed comments or additional information.";
    }
    if (!values.confirmed) {
      errors.confirmed = "Confirm that the information provided is accurate.";
    }
    return errors;
  }

  function handleDocumentChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setDocuments((current) => [
      ...current,
      ...files.map((file, index) => ({
        id: `${file.name}-${Date.now()}-${index}`,
        name: file.name,
        description: file.name.split(".").pop()?.toUpperCase() ?? "DOCUMENT",
      })),
    ]);
    event.target.value = "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmissionError(null);
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(".offboarding-request-form [aria-invalid='true']")
          ?.focus(),
      );
      return;
    }
    setDialog("submit-confirmation");
  }

  async function handleConfirmSubmission() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const submittedRequest = await offboardingService.submitRequest({
        resignationDate: values.resignationDate,
        proposedLastWorkingDay: values.proposedLastWorkingDay,
        reason: values.reason,
        comments: values.comments,
        documents: documents.map(({ name, description }) => ({
          name,
          description,
        })),
      });
      setRequest(submittedRequest);
      setDialog("submitted");
    } catch (error) {
      setDialog(null);
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Could not submit the offboarding request.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmRevoke() {
    if (isRevoking) return;
    if (!request) {
      setDialog(null);
      setSubmissionError("No submitted offboarding request is available.");
      return;
    }

    setIsRevoking(true);
    setSubmissionError(null);
    try {
      const revokedRequest = await offboardingService.revokeRequest(request.id);
      setRequest((current) =>
        current ? { ...current, status: revokedRequest.status } : current,
      );
      setDialog("revoked");
    } catch (error) {
      setDialog(null);
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Could not revoke the offboarding request.",
      );
    } finally {
      setIsRevoking(false);
    }
  }

  function showRequestPreview() {
    setDialog(null);
    setPageMode("preview");
  }

  function handleBack() {
    if (pageMode === "preview") {
      if (request?.status === "Revoked") {
        setValues({ ...OFFBOARDING_FORM_DEFAULTS });
        setDocuments([...OFFBOARDING_DOCUMENTS]);
        setRequest(null);
        setSubmissionError(null);
        setFieldErrors({});
      }
      setPageMode("form");
      return;
    }

    if (isDirty) {
      setDialog("discard-confirmation");
      return;
    }

    navigate(backRoute);
  }

  function handleConfirmDiscard() {
    setDialog(null);
    navigate(backRoute);
  }

  return (
    <div className="offboarding-request-page">
      <header className="offboarding-request-heading">
        <PageBackButton onClick={handleBack} />
        <div>
          <h1>{targetMember ? "Team Offboarding" : "My Offboarding"}</h1>
          <p>
            {targetMember
              ? `Manage and submit offboarding request for ${targetMember.name}.`
              : "Manage and submit your offboarding request."}
          </p>
        </div>
        {pageMode === "preview" && request && (
          <button
            className="offboarding-review-revoke"
            type="button"
            disabled={request.status === "Revoked"}
            onClick={() => {
              setSubmissionError(null);
              setDialog("revoke-confirmation");
            }}
          >
            Revoke
          </button>
        )}
      </header>

      {tabs}

      <section
        className="offboarding-employee-summary card"
        aria-label="Employee details"
      >
        <div className="offboarding-employee-summary__identity">
          <span className="offboarding-employee-summary__avatar">
            {subjectInitials}
          </span>
          <div>
            <strong>{subjectName}</strong>
            <small>Employee ID: {subjectId}</small>
          </div>
        </div>
        <div className="offboarding-employee-summary__item">
          <span>Domain</span>
          <strong>{subjectDomain}</strong>
          <span>Role</span>
          <strong>{subjectRole}</strong>
        </div>
        <div className="offboarding-employee-summary__item">
          <span>Reports To</span>
          <strong>{subjectReportsTo}</strong>
          <span>Date of Joining</span>
          <strong>{subjectJoinedDate}</strong>
        </div>
        <div className="offboarding-employee-summary__prompt">
          <span>Request access</span>
          <strong>Initiate offboarding</strong>
          <small>
            {targetMember
              ? `Complete the form below to submit for ${targetMember.name}.`
              : "Complete the form below to raise a request."}
          </small>
        </div>
      </section>

      {pageMode === "form" ? (
        <div className="offboarding-request-content">
          <form
            className="offboarding-request-form card"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="offboarding-request-form__heading">
              <h2>Initiate Off-boarding Request</h2>
              <p>Provide your resignation details for HR review.</p>
            </div>

            <div className="offboarding-request-fields">
              <label className="offboarding-field">
                <span>
                  Resignation Date <b>*</b>
                </span>
                <span className="offboarding-date-input">
                  <input
                    type="date"
                    max={values.proposedLastWorkingDay || undefined}
                    value={values.resignationDate}
                    onChange={(event) =>
                      updateValue("resignationDate", event.target.value)
                    }
                    aria-invalid={Boolean(fieldErrors.resignationDate)}
                    aria-describedby={
                      fieldErrors.resignationDate ? "resignation-date-error" : undefined
                    }
                  />
                  <button
                    ref={resignationDateTriggerRef}
                    type="button"
                    className="offboarding-date-input__trigger"
                    aria-label="Open resignation date calendar"
                    aria-haspopup="dialog"
                    aria-expanded={openDateCalendar === "resignation"}
                    onClick={() =>
                      setOpenDateCalendar((current) =>
                        current === "resignation" ? null : "resignation",
                      )
                    }
                  >
                    <CalendarIcon />
                  </button>
                  {openDateCalendar === "resignation" && (
                    <DatePickerCalendar
                      anchorRef={resignationDateTriggerRef}
                      ariaLabel="Resignation Date"
                      value={values.resignationDate}
                      onSelect={(date) => updateValue("resignationDate", date)}
                      onClose={() => setOpenDateCalendar(null)}
                    />
                  )}
                </span>
                <FieldError
                  id="resignation-date-error"
                  message={fieldErrors.resignationDate}
                />
              </label>

              <label className="offboarding-field">
                <span>
                  Proposed Last Working Day <b>*</b>
                </span>
                <span className="offboarding-date-input">
                  <input
                    type="date"
                    min={values.resignationDate || undefined}
                    value={values.proposedLastWorkingDay}
                    onChange={(event) =>
                      updateValue("proposedLastWorkingDay", event.target.value)
                    }
                    aria-invalid={Boolean(fieldErrors.proposedLastWorkingDay)}
                    aria-describedby={
                      fieldErrors.proposedLastWorkingDay ? "last-working-day-error" : undefined
                    }
                  />
                  <button
                    ref={lastWorkingDayTriggerRef}
                    type="button"
                    className="offboarding-date-input__trigger"
                    aria-label="Open proposed last working day calendar"
                    aria-haspopup="dialog"
                    aria-expanded={openDateCalendar === "lastWorkingDay"}
                    onClick={() =>
                      setOpenDateCalendar((current) =>
                        current === "lastWorkingDay" ? null : "lastWorkingDay",
                      )
                    }
                  >
                    <CalendarIcon />
                  </button>
                  {openDateCalendar === "lastWorkingDay" && (
                    <DatePickerCalendar
                      anchorRef={lastWorkingDayTriggerRef}
                      ariaLabel="Proposed Last Working Day"
                      value={values.proposedLastWorkingDay}
                      min={values.resignationDate || undefined}
                      onSelect={(date) =>
                        updateValue("proposedLastWorkingDay", date)
                      }
                      onClose={() => setOpenDateCalendar(null)}
                    />
                  )}
                </span>
                <FieldError
                  id="last-working-day-error"
                  message={fieldErrors.proposedLastWorkingDay}
                />
              </label>

              <label className="offboarding-field offboarding-field--wide">
                <span>
                  Reason for Resignation <b>*</b>
                </span>
                <select
                  value={values.reason}
                  onChange={(event) =>
                    updateValue("reason", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.reason)}
                  aria-describedby={fieldErrors.reason ? "reason-error" : undefined}
                >
                  <option value="" disabled>
                    Select a reason
                  </option>
                  {OFFBOARDING_REASON_OPTIONS.map((reason) => (
                    <option value={reason} key={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
                <small className="offboarding-field__hint">
                  Options: Career Growth, Higher Studies, Personal Reasons,
                  Relocation, Other
                </small>
                <FieldError id="reason-error" message={fieldErrors.reason} />
              </label>

              <label className="offboarding-field offboarding-field--wide">
                <span>
                  Detailed Comments / Additional Information <b>*</b>
                </span>
                <textarea
                  value={values.comments}
                  onChange={(event) =>
                    updateValue("comments", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.comments)}
                  aria-describedby={fieldErrors.comments ? "comments-error" : undefined}
                  rows={3}
                />
                <FieldError id="comments-error" message={fieldErrors.comments} />
              </label>
            </div>

            <section
              className="offboarding-documents"
              aria-label="Supporting Documents"
            >
              <div className="offboarding-documents__heading">
                <h3>Supporting Documents</h3>
                <p>
                  Supported file types: PDF, DOC, DOCX. Attachments are
                  optional.
                </p>
              </div>
              <div className="offboarding-documents__list">
                <label className="offboarding-document-upload">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    multiple
                    onChange={handleDocumentChange}
                  />
                  <span className="offboarding-document-upload__icon">
                    <PlusIcon />
                  </span>
                  <span>
                    <strong>Upload Document</strong>
                    <small>Choose a file</small>
                  </span>
                </label>
                {documents.map((document) => (
                  <article className="offboarding-document" key={document.id}>
                    <span className="offboarding-document__type">PDF</span>
                    <span className="offboarding-document__details">
                      <strong>{document.name}</strong>
                      <small>{document.description}</small>
                    </span>
                  </article>
                ))}
              </div>
            </section>

            <label className="offboarding-confirmation">
              <input
                type="checkbox"
                checked={values.confirmed}
                onChange={(event) =>
                  updateValue("confirmed", event.target.checked)
                }
                aria-invalid={Boolean(fieldErrors.confirmed)}
                aria-describedby={fieldErrors.confirmed ? "confirmed-error" : undefined}
              />
              <span>
                I confirm that the information provided in this Offboarding
                request is accurate.
              </span>
            </label>
            <FieldError id="confirmed-error" message={fieldErrors.confirmed} />

            {submissionError && (
              <StatusBanner tone="error" message={submissionError} />
            )}

            <div className="offboarding-request-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleBack}
              >
                Cancel
              </button>
              <button
                ref={submitButtonRef}
                type="submit"
                className="btn-primary"
              >
                Submit
              </button>
            </div>
          </form>

          <aside className="offboarding-request-preview card">
            <div className="offboarding-request-preview__heading">
              <span aria-hidden="true">
                <CheckIcon />
              </span>
              <div>
                <h2>Offboarding Request Preview</h2>
                <p>Have a look at your offboarding request</p>
              </div>
            </div>
            <div className="offboarding-request-preview__status">
              <span>Submission status</span>
              <strong>{request?.status ?? "Not Submitted"}</strong>
            </div>
            <section className="offboarding-request-preview__summary">
              <h3>Request Summary</h3>
              <div>
                <span>Resignation date</span>
                <strong>{formatLongDate(values.resignationDate)}</strong>
              </div>
              <div>
                <span>Proposed last day</span>
                <strong>{formatLongDate(values.proposedLastWorkingDay)}</strong>
              </div>
            </section>
          </aside>
        </div>
      ) : (
        <div className="offboarding-review-content">
          <section className="offboarding-review-details card">
            {submissionError && (
              <StatusBanner tone="error" message={submissionError} />
            )}
            <div className="offboarding-request-form__heading">
              <h2>View Off-boarding Request</h2>
              <p>Review the details of your submitted request.</p>
            </div>
            <div className="offboarding-review-fields">
              <div>
                <span>Resignation date</span>
                <strong>{formatLongDate(values.resignationDate)}</strong>
              </div>
              <div>
                <span>Proposed last working day</span>
                <strong>{formatLongDate(values.proposedLastWorkingDay)}</strong>
              </div>
              <div className="offboarding-review-fields__wide">
                <span>Reason for resignation</span>
                <strong>{values.reason}</strong>
              </div>
              <div className="offboarding-review-fields__wide">
                <span>Detailed Comments / Additional Information</span>
                <p>{values.comments}</p>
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
                {documents.map((document) => (
                  <article className="offboarding-document" key={document.id}>
                    <span className="offboarding-document__type">
                      {document.description.split(" ")[0].toUpperCase()}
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
                <p>Your submitted request status and summary</p>
              </div>
            </div>
            <div className="offboarding-request-preview__status">
              <span>Submission status</span>
              <strong
                className={`offboarding-status--${request?.status === "Revoked" ? "revoked" : "pending"}`}
              >
                {request?.status ?? "Pending approval"}
              </strong>
            </div>
            <section className="offboarding-request-preview__summary">
              <h3>Request Summary</h3>
              <div>
                <span>Resignation date</span>
                <strong>{formatLongDate(values.resignationDate)}</strong>
              </div>
              <div>
                <span>Proposed last day</span>
                <strong>{formatLongDate(values.proposedLastWorkingDay)}</strong>
              </div>
            </section>
          </aside>
        </div>
      )}

      {dialog && (
        <div
          className="offboarding-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              if (dialog === "revoked") {
                handleRevokedDismiss();
              } else {
                setDialog(null);
              }
            }
          }}
        >
          <section
            className={`offboarding-confirmation-dialog ${
              dialog === "submitted" || dialog === "revoked"
                ? "offboarding-confirmation-dialog--success"
                : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="offboarding-confirmation-title"
            aria-describedby="offboarding-confirmation-description"
          >
            <span
              className="offboarding-confirmation-dialog__icon"
              aria-hidden="true"
            >
              {dialog === "submitted" || dialog === "revoked" ? (
                <CheckIcon />
              ) : (
                <span>!</span>
              )}
            </span>
            <h2 id="offboarding-confirmation-title">
              {dialog === "submit-confirmation"
                ? "Confirm Offboarding Request"
                : dialog === "discard-confirmation"
                  ? "Discard Offboarding Changes?"
                  : dialog === "submitted"
                    ? "Offboarding request submitted"
                    : dialog === "revoke-confirmation"
                      ? "Confirm Revoke Offboarding"
                      : "Offboarding Revoked"}
            </h2>
            <p id="offboarding-confirmation-description">
              {dialog === "submit-confirmation"
                ? "Are you sure you want to submit this offboarding request?"
                : dialog === "discard-confirmation"
                  ? "You have unsaved changes. Are you sure you want to leave this form?"
                  : dialog === "submitted"
                    ? "Your offboarding request has been submitted successfully. It will be reviewed by your HR."
                    : dialog === "revoke-confirmation"
                      ? "Are you sure you want to revoke this offboarding request?"
                      : "Your offboarding request has been revoked successfully. It will not be processed by HR."}
              {(dialog === "submit-confirmation" ||
                dialog === "revoke-confirmation") && (
                <>
                  <br />
                  Please review the details before proceeding.
                </>
              )}
            </p>
            {dialog === "submitted" && (
              <div className="offboarding-confirmation-dialog__status">
                <i aria-hidden="true" />
                <strong>Status: Pending approval</strong>
              </div>
            )}
            {(dialog === "submit-confirmation" ||
              dialog === "revoke-confirmation") && (
              <div className="offboarding-confirmation-dialog__summary">
                <h3>Request Summary</h3>
                <div>
                  <span>Resignation date</span>
                  <strong>{formatLongDate(values.resignationDate)}</strong>
                </div>
                <div>
                  <span>Proposed last day</span>
                  <strong>
                    {formatLongDate(values.proposedLastWorkingDay)}
                  </strong>
                </div>
              </div>
            )}
            <div className="offboarding-confirmation-dialog__actions">
              {dialog === "submit-confirmation" ||
              dialog === "revoke-confirmation" ||
              dialog === "discard-confirmation" ? (
                <>
                  <button
                    ref={cancelConfirmationButtonRef}
                    type="button"
                    onClick={() => setDialog(null)}
                  >
                    {dialog === "discard-confirmation"
                      ? "Keep Editing"
                      : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || isRevoking}
                    onClick={
                      dialog === "discard-confirmation"
                        ? handleConfirmDiscard
                        : dialog === "submit-confirmation"
                          ? handleConfirmSubmission
                          : handleConfirmRevoke
                    }
                  >
                    {dialog === "discard-confirmation"
                      ? "Discard"
                      : isSubmitting || isRevoking
                        ? "Submitting..."
                        : "Confirm"}
                  </button>
                </>
              ) : (
                <button
                  ref={successButtonRef}
                  type="button"
                  onClick={
                    dialog === "revoked"
                      ? handleRevokedDismiss
                      : showRequestPreview
                  }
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
