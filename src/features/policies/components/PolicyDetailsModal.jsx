import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon } from "@/assets/icons";
import PolicyDocumentIcon from "./PolicyDocumentIcon";

export default function PolicyDetailsModal({ policy, onClose, canManage = false, onEdit }) {
  const titleId = useId();
  const closeButtonRef = useRef(null);
  const [previewNote, setPreviewNote] = useState("");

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

  function viewDocument(doc) {
    if (doc.url) {
      window.open(doc.url, "_blank", "noopener");
      setPreviewNote("");
    } else {
      setPreviewNote(`"${doc.name}" is an illustrative document, so there is no file to open.`);
    }
  }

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
              <button type="button" className="policies-modal__edit" onClick={onEdit}>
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
            <p>{policy.description || "No description has been added for this policy."}</p>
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
                <article className="policy-document" key={document.id}>
                  <span className="policy-document-icon" aria-hidden="true">
                    <PolicyDocumentIcon />
                  </span>
                  <div className="policy-document__info">
                    <h4>{document.name}</h4>
                    <p>
                      {document.type} · {document.caption}
                    </p>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      className="policy-document__view"
                      onClick={() => viewDocument(document)}
                      aria-label={`View ${document.name}`}
                    >
                      View
                    </button>
                  )}
                </article>
              ))}
            </div>
            {previewNote && (
              <p className="policies-modal__note" role="status">
                {previewNote}
              </p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
