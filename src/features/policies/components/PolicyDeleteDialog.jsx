import { useEffect, useId, useRef } from "react";

export default function PolicyDeleteDialog({ policy, onCancel, onConfirm }) {
  const titleId = useId();
  const cancelRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel]);

  const count = policy.documents.length;

  return (
    <div
      className="policies-modal__overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        className="policies-modal policies-confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <h2 id={titleId}>Delete policy?</h2>
        <p>
          &ldquo;{policy.title}&rdquo; and its {count} attached document{count === 1 ? "" : "s"} will be
          removed. This cannot be undone.
        </p>
        <div className="policies-confirm__actions">
          <button ref={cancelRef} type="button" className="policy-btn policy-btn--soft" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="policy-btn policy-btn--danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </section>
    </div>
  );
}
