import { useEffect, useId, useRef } from "react";
import { CloseIcon } from "@/assets/icons";
import PolicyDocumentIcon from "./PolicyDocumentIcon";

// Sample PDF served from /public until real policy files are available.
const SAMPLE_POLICY_PDF = "/sample-policy.pdf";

export default function PolicyDetailsModal({
  policy,
  onClose,
  canManage = false,
  onEdit,
}) {
  const titleId = useId();
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="policies-modal__overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="policies-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="policies-modal__header">
          <h2 id={titleId}>{policy.title}</h2>
          <div className="policies-modal__header-actions">
            {canManage && (
              <button
                type="button"
                className="policies-modal__edit"
                onClick={onEdit}
              >
                Edit
              </button>
            )}
            <button
              ref={closeButtonRef}
              className="policies-modal__close"
              type="button"
              aria-label="Close policy details"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <div className="policies-modal__content">
          <section className="policies-modal__description">
            <h3>Policy Description</h3>
            <p>{policy.description}</p>
          </section>

          <section
            className="policies-modal__documents"
            aria-labelledby={`${titleId}-documents`}
          >
            <h3 id={`${titleId}-documents`}>
              Attached Documents ({policy.documents.length})
            </h3>
            <div className="policies-modal__document-list">
              {policy.documents.map((document) => (
                <a
                  className="policy-document"
                  key={document.id}
                  href={document.url || SAMPLE_POLICY_PDF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${document.name} in a new tab`}
                >
                  <span className="policy-document-icon" aria-hidden="true">
                    <PolicyDocumentIcon />
                  </span>
                  <div>
                    <h4>{document.name}</h4>
                    <p>
                      {document.type} · {document.caption}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
