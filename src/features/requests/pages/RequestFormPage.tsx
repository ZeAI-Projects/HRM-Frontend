import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CalendarIcon,
  ChevronDownIcon,
  CheckIcon,
  ClockIcon,
  ListMenuIcon,
  PlusIcon,
  UserIcon,
} from "@/assets/icons";
import { DatePickerCalendar } from "@/components/common/DatePickerCalendar";
import { StatusBanner } from "@/components/common/StatusBanner";
import { PageBackButton } from "@/components/common/PageBackButton";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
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
  PERMISSION_BALANCE_SUMMARY,
  PERMISSION_TIME_OPTIONS,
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
  { title: string; editTitle: string; caption: string; section: string }
> = {
  leave: {
    title: "Request Leave",
    editTitle: "Edit Leave Request",
    caption: "Fill in the details below to submit your leave request",
    section: "Leave Application Details",
  },
  permission: {
    title: "Request Permission",
    editTitle: "Edit Permission Request",
    caption: "Fill in the details below to submit your permission request",
    section: "Permission Application Details",
  },
  wfh: {
    title: "Request WFH",
    editTitle: "Edit WFH Request",
    caption: "Fill in the details below to submit your WFH request",
    section: "Work From Home Request Details",
  },
};

const CONFIRMATION_DETAILS: Record<
  RequestKind,
  { heading: string; question: string; supportingText: string }
> = {
  leave: {
    heading: "Confirm Leave Request",
    question: "Are you sure you want to submit this leave request?",
    supportingText: "Please review the details before proceeding.",
  },
  permission: {
    heading: "Confirm Permission Request",
    question: "Are you sure you want to submit this permission request?",
    supportingText: "Please review the details before proceeding.",
  },
  wfh: {
    heading: "Confirm WFH Request",
    question: "Are you sure you want to submit this WFH request?",
    supportingText: "Please review the details before proceeding.",
  },
};

const THREE_STAGE_APPROVAL_FLOW = [
  { title: "Requested", detail: "Employee" },
  { title: "TL Approval", detail: "Level 1" },
  { title: "HR Approval", detail: "Level 2" },
];

const PERMISSION_APPROVAL_FLOW = THREE_STAGE_APPROVAL_FLOW.slice(0, 2);
const TEAM_LEAD_APPROVAL_FLOW = [
  { title: "Requested", detail: "" },
  { title: "HR Approval", detail: "" },
];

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

interface RequestSummaryField {
  label: string;
  value: string;
}

function formatSummaryDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatSummaryDateRange(startDate: string, endDate: string): string {
  const start = formatSummaryDate(startDate);
  return startDate === endDate
    ? start
    : `${start} – ${formatSummaryDate(endDate)}`;
}

function formatSummaryTime(value: string): string {
  const [hours, minutes] = value.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getRequestSummary(
  kind: RequestKind,
  draft: RequestDraft,
): RequestSummaryField[] {
  if (kind === "leave") {
    const dateRange = formatSummaryDateRange(draft.startDate, draft.endDate);
    return [
      { label: "Leave Type", value: draft.leaveType },
      {
        label: "Duration & Dates",
        value:
          draft.leaveDuration === "half"
            ? `Half day · ${dateRange}`
            : dateRange,
      },
    ];
  }

  if (kind === "permission") {
    return [
      { label: "Permission Date", value: formatSummaryDate(draft.startDate) },
      {
        label: "Duration",
        value: `${formatSummaryTime(draft.startTime)} – ${formatSummaryTime(
          draft.endTime,
        )} (${Number(draft.hours)}h)`,
      },
    ];
  }

  return [
    {
      label: "Duration & Dates",
      value: formatSummaryDateRange(draft.startDate, draft.endDate),
    },
  ];
}

function RequestConfirmationDialog({
  kind,
  editing,
  draft,
  actionError,
  submitting,
  onCancel,
  onConfirm,
}: {
  kind: RequestKind;
  editing: boolean;
  draft: RequestDraft;
  actionError: string | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const details = editing
    ? {
        heading: `Confirm ${kind === "wfh" ? "WFH" : kind === "leave" ? "Leave" : "Permission"} Request Changes`,
        question: "Are you sure you want to save these changes?",
        supportingText: CONFIRMATION_DETAILS[kind].supportingText,
      }
    : CONFIRMATION_DETAILS[kind];
  const summary = getRequestSummary(kind, draft);

  return (
    <div className="request-confirmation-backdrop">
      <section
        className="request-confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-confirmation-title"
        aria-describedby="request-confirmation-question request-confirmation-support"
      >
        <span className="request-confirmation-modal__icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <circle
              cx="24"
              cy="24"
              r="21.5"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M24 13v13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="24" cy="33" r="1.4" fill="currentColor" />
          </svg>
        </span>
        <h2 id="request-confirmation-title">{details.heading}</h2>
        <p
          className="request-confirmation-modal__question"
          id="request-confirmation-question"
        >
          {details.question}
        </p>
        <p
          className="request-confirmation-modal__support"
          id="request-confirmation-support"
        >
          {details.supportingText}
        </p>
        <section
          className="request-confirmation-modal__summary"
          aria-labelledby="request-confirmation-summary-title"
        >
          <h3 id="request-confirmation-summary-title">Request Summary</h3>
          <dl>
            {summary.map((field) => (
              <div key={field.label}>
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {actionError && (
          <StatusBanner
            tone="error"
            message={actionError}
            actionLabel="Retry"
            onAction={onConfirm}
          />
        )}
        <div className="request-confirmation-modal__actions">
          <button type="button" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={submitting}>
            {submitting ? "Submitting..." : "Confirm"}
          </button>
        </div>
      </section>
    </div>
  );
}

export function RequestFormPage({ kind }: RequestFormPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useCurrentUser();
  const isTeamLead = user.demoRole === "team-lead";
  const requestedEdit =
    (location.state as { request?: EmployeeRequest } | null)?.request ?? null;
  const requestedEditId =
    typeof requestedEdit?.id === "string" ? requestedEdit.id : null;
  const [editingRequest, setEditingRequest] = useState<EmployeeRequest | null>(
    null,
  );
  const [editLoading, setEditLoading] = useState(Boolean(requestedEditId));
  const [draft, setDraft] = useState<RequestDraft>({ ...INITIAL_DRAFT, kind });
  const [fieldErrors, setFieldErrors] = useState<RequestFieldErrors>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "confirm" | "submitted">("form");
  const [submitting, setSubmitting] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [openDateCalendar, setOpenDateCalendar] = useState<
    "start" | "end" | null
  >(null);
  const submissionInFlight = useRef(false);
  const startDateTriggerRef = useRef<HTMLButtonElement>(null);
  const endDateTriggerRef = useRef<HTMLButtonElement>(null);
  const details = FORM_DETAILS[kind];

  useEffect(() => {
    if (!requestedEditId) {
      setEditingRequest(null);
      setEditLoading(false);
      return;
    }

    let active = true;
    setEditLoading(true);
    setActionError(null);
    void requestService
      .getRequests()
      .then((requests) => {
        if (!active) return;
        const match = requests.find(
          (request) => request.id === requestedEditId && request.kind === kind,
        );
        if (
          !match ||
          (match.employeeId !== DEFAULT_EMPLOYEE.id &&
            match.employeeId !== user.id)
        ) {
          setEditingRequest(null);
          setActionError("You can only edit your own requests.");
          navigate(getListRoute(kind), { replace: true });
          return;
        }

        setEditingRequest(match);
        setDraft({
          ...INITIAL_DRAFT,
          kind,
          title: match.title,
          description: match.description,
          projectName: match.projectName,
          startDate: match.startDate,
          endDate: match.endDate,
          contactNumber: match.contactNumber,
          leaveType: match.leaveType ?? "",
          leaveDuration: match.leaveDuration ?? "full",
          hours: match.hours === undefined ? "" : String(match.hours),
          startTime: match.startTime ?? "",
          endTime: match.endTime ?? "",
        });
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setEditingRequest(null);
        setActionError(
          loadError instanceof Error
            ? loadError.message
            : "Could not verify request ownership.",
        );
        navigate(getListRoute(kind), { replace: true });
      })
      .finally(() => {
        if (active) setEditLoading(false);
      });

    return () => {
      active = false;
    };
  }, [kind, location.key, navigate, requestedEditId]);

  const approvalStages = isTeamLead
    ? TEAM_LEAD_APPROVAL_FLOW
    : kind === "permission"
      ? PERMISSION_APPROVAL_FLOW
      : THREE_STAGE_APPROVAL_FLOW;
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

  function updateStartDate(nextDate: string) {
    setDraft((current) => ({
      ...current,
      startDate: nextDate,
      ...(kind === "permission" ||
      (kind === "leave" && current.leaveDuration === "half")
        ? { endDate: nextDate }
        : kind === "wfh" &&
            current.endDate &&
            nextDate &&
            current.endDate < nextDate
          ? { endDate: "" }
          : kind === "leave" && current.endDate < nextDate
            ? { endDate: nextDate }
            : {}),
    }));
    setFieldErrors((current) => ({
      ...current,
      startDate: undefined,
      endDate: undefined,
    }));
  }

  function updateEndDate(nextEndDate: string) {
    setDraft((current) => ({
      ...current,
      endDate: nextEndDate,
      ...(kind === "wfh" &&
      current.startDate &&
      nextEndDate &&
      nextEndDate < current.startDate
        ? { startDate: "" }
        : {}),
    }));
    setFieldErrors((current) => ({
      ...current,
      startDate: undefined,
      endDate: undefined,
    }));
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestedEditId && !editingRequest) {
      setActionError("You can only edit your own requests.");
      return;
    }
    const normalizedDraft = { ...draft, title: draft.title.trim() };
    setDraft(normalizedDraft);
    const errors = getRequestValidationErrors(normalizedDraft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setActionError(null);
    setStep("confirm");
  }

  async function handleSubmit() {
    if (submissionInFlight.current || submitting) return;
    if (
      requestedEditId &&
      (!editingRequest || editingRequest.employeeId !== DEFAULT_EMPLOYEE.id)
    ) {
      setActionError("You can only edit your own requests.");
      setStep("form");
      return;
    }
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
      if (editingRequest) {
        await requestService.updateRequest(editingRequest.id, payload);
      } else {
        await requestService.createRequest(payload);
      }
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
      <header className="request-form-heading">
        <PageBackButton
          onClick={requestLeaveNavigation}
          ariaLabel={`Back to ${FORM_DETAILS[kind].title.replace("Request ", "")}`}
        />
        <div>
          <h1>{editingRequest ? details.editTitle : details.title}</h1>
          <p>
            {editingRequest
              ? "Update the request details before saving your changes."
              : details.caption}
          </p>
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
                  <input id="request-employee" value={user.name} readOnly />
                </div>
              </div>
              <div className="request-form-field request-form-field--readonly">
                <label htmlFor="request-employee-id">Employee ID</label>
                <div className="request-input-with-icon">
                  <UserIcon />
                  <input id="request-employee-id" value={user.id} readOnly />
                </div>
              </div>

              {kind === "leave" && (
                <>
                  <div className="request-form-field">
                    <label htmlFor="request-leave-type">
                      Leave Type <span>*</span>
                    </label>
                    <div className="request-select">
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
                      <ChevronDownIcon className="request-select__chevron" />
                    </div>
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
                    type="text"
                    inputMode="decimal"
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
                    max={
                      kind !== "permission" && draft.endDate
                        ? draft.endDate
                        : undefined
                    }
                    value={draft.startDate}
                    aria-invalid={Boolean(fieldErrors.startDate)}
                    aria-describedby={
                      fieldErrors.startDate ? "start-date-error" : undefined
                    }
                    onChange={(event) => updateStartDate(event.target.value)}
                    required
                  />
                  <button
                    ref={startDateTriggerRef}
                    type="button"
                    className="request-date-input__trigger"
                    aria-label="Open start date calendar"
                    aria-haspopup="dialog"
                    aria-expanded={openDateCalendar === "start"}
                    onClick={() =>
                      setOpenDateCalendar((current) =>
                        current === "start" ? null : "start",
                      )
                    }
                  >
                    <CalendarIcon />
                  </button>
                  {openDateCalendar === "start" && (
                    <DatePickerCalendar
                      anchorRef={startDateTriggerRef}
                      ariaLabel={
                        kind === "permission" ? "Permission Date" : "Start Date"
                      }
                      value={draft.startDate}
                      max={
                        kind !== "permission" && draft.endDate
                          ? draft.endDate
                          : undefined
                      }
                      onSelect={updateStartDate}
                      onClose={() => setOpenDateCalendar(null)}
                    />
                  )}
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
                      onChange={(event) => updateEndDate(event.target.value)}
                      aria-invalid={Boolean(fieldErrors.endDate)}
                      aria-describedby={
                        fieldErrors.endDate ? "end-date-error" : undefined
                      }
                      required
                    />
                    <button
                      ref={endDateTriggerRef}
                      type="button"
                      className="request-date-input__trigger"
                      aria-label="Open end date calendar"
                      aria-haspopup="dialog"
                      aria-expanded={openDateCalendar === "end"}
                      onClick={() =>
                        setOpenDateCalendar((current) =>
                          current === "end" ? null : "end",
                        )
                      }
                    >
                      <CalendarIcon />
                    </button>
                    {openDateCalendar === "end" && (
                      <DatePickerCalendar
                        anchorRef={endDateTriggerRef}
                        ariaLabel="End Date"
                        value={draft.endDate}
                        min={draft.startDate || undefined}
                        max={
                          kind === "leave" && draft.leaveDuration === "half"
                            ? draft.startDate || undefined
                            : undefined
                        }
                        onSelect={updateEndDate}
                        onClose={() => setOpenDateCalendar(null)}
                      />
                    )}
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
                    <div className="request-select">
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
                      <ChevronDownIcon className="request-select__chevron" />
                    </div>
                    <FieldError
                      id="start-time-error"
                      message={fieldErrors.startTime}
                    />
                  </div>
                  <div className="request-form-field">
                    <label htmlFor="request-end-time">
                      End Time <span>*</span>
                    </label>
                    <div className="request-select">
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
                      <ChevronDownIcon className="request-select__chevron" />
                    </div>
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
                  <input
                    id="request-manager"
                    value={isTeamLead ? "Gray Williams" : "Maya Chen"}
                    readOnly
                  />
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
                <input
                  id="request-title"
                  type="text"
                  value={draft.title}
                  onChange={(event) => updateDraft("title", event.target.value)}
                  placeholder={`Enter ${kind === "wfh" ? "WFH" : kind} title`}
                  maxLength={100}
                  aria-invalid={Boolean(fieldErrors.title)}
                  aria-describedby={
                    fieldErrors.title ? "title-error" : undefined
                  }
                  required
                />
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
                  <ChevronDownIcon className="request-select__chevron" />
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
                  <span className="request-character-count">
                    {draft.description.length} / 500
                  </span>
                </div>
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
                        <ListMenuIcon />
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
                        <PlusIcon />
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
                      <svg viewBox="0 0 22 22" fill="none">
                        <path
                          d="M11 5v12M5 11h12"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                      </svg>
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
              <section
                className={`request-aside-card request-approval-flow ${
                  approvalStages.length === 2
                    ? "request-approval-flow--two-stage"
                    : "request-approval-flow--three-stage"
                }`}
              >
                <h3>Approval Flow</h3>
                <p>Your request follows this approval sequence.</p>
                <ol>
                  {approvalStages.map((stage, index) => (
                    <li key={stage.title}>
                      <span>{index + 1}</span>
                      <strong>{stage.title}</strong>
                      {stage.detail && <small>{stage.detail}</small>}
                    </li>
                  ))}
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
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <circle cx="10" cy="10" r="10" fill="#EFE7FF" />
                      <path
                        d="M10 4v6l4 3"
                        stroke="#7038DF"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>
                      <strong>Please review your dates and WFH title</strong>
                      <small>before submitting the request.</small>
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
            <button
              type="submit"
              className="btn-primary"
              disabled={
                submitting ||
                editLoading ||
                (requestedEditId !== null && !editingRequest)
              }
            >
              {editingRequest ? "Review Changes" : "Apply"}
            </button>
          </div>
        </form>
      </section>

      {step === "confirm" && (
        <RequestConfirmationDialog
          kind={kind}
          editing={Boolean(editingRequest)}
          draft={draft}
          actionError={actionError}
          submitting={submitting}
          onCancel={() => setStep("form")}
          onConfirm={() => void handleSubmit()}
        />
      )}

      {step === "submitted" && (
        <div className="request-modal-backdrop">
          <section
            className="request-modal card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
          >
            <span
              className="request-modal__icon request-modal__icon--success"
              aria-hidden="true"
            >
              <CheckIcon width={28} height={28} />
            </span>
            <h2 id="request-modal-title">
              {editingRequest
                ? `${kind === "leave" ? "Leave" : kind === "permission" ? "Permission" : "WFH"} request updated`
                : kind === "leave"
                  ? "Leave request submitted"
                  : kind === "permission"
                    ? "Permission request submitted"
                    : "WFH request submitted"}
            </h2>
            <p>
              {editingRequest
                ? "Your request has been updated successfully."
                : isTeamLead
                  ? `Your ${kind === "wfh" ? "WFH" : kind === "permission" ? "permission" : "leave"} request has been submitted successfully. It will be reviewed by HR.`
                  : kind === "permission"
                    ? "Your permission request has been submitted successfully. It will be reviewed by your Team Lead."
                    : kind === "wfh"
                      ? "Your WFH request has been submitted successfully. It will be reviewed by your Team Lead and HR."
                      : "Your leave request has been submitted successfully. It will be reviewed by your Team Lead and HR."}
            </p>
            <div className="request-submitted-status">
              <span aria-hidden="true" />
              Status:{" "}
              {editingRequest?.status ??
                (isTeamLead
                  ? "Pending HR approval"
                  : "Pending Team Lead approval")}
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                navigate(
                  getListRoute(kind),
                  isTeamLead
                    ? {
                        state: {
                          requestView: "my",
                        },
                      }
                    : undefined,
                )
              }
            >
              Got it
            </button>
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
