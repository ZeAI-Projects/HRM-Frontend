import { CheckIcon } from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import type { RequestSummaryField } from "@/features/requests/utils/requestSummary";

export function RequestConfirmationModal({
  heading,
  question,
  supportingText,
  summaryFields,
  actionError,
  submitting,
  onCancel,
  onConfirm,
}: {
  heading: string;
  question: string;
  supportingText: string;
  summaryFields: RequestSummaryField[];
  actionError: string | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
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
        <h2 id="request-confirmation-title">{heading}</h2>
        <p
          className="request-confirmation-modal__question"
          id="request-confirmation-question"
        >
          {question}
        </p>
        <p
          className="request-confirmation-modal__support"
          id="request-confirmation-support"
        >
          {supportingText}
        </p>
        <section
          className="request-confirmation-modal__summary"
          aria-labelledby="request-confirmation-summary-title"
        >
          <h3 id="request-confirmation-summary-title">Request Summary</h3>
          <dl>
            {summaryFields.map((field) => (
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

export function RequestSubmissionModal({
  title,
  description,
  statusLabel,
  onConfirm,
}: {
  title: string;
  description: string;
  statusLabel: string;
  onConfirm: () => void;
}) {
  return (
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
        <h2 id="request-modal-title">{title}</h2>
        <p>{description}</p>
        <div className="request-submitted-status">
          <span aria-hidden="true" />
          Status: {statusLabel}
        </div>
        <button type="button" className="btn-primary" onClick={onConfirm}>
          Got it
        </button>
      </section>
    </div>
  );
}
