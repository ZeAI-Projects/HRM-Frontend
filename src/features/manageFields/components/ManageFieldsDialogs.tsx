import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";

/** Shared modal shell: overlay, "!" badge, title, Escape / backdrop to close, focus on open. */
function DialogShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="mf-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="mf-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <span className="mf-dialog__icon" aria-hidden="true">
          <span>!</span>
        </span>
        <h2>{title}</h2>
        {subtitle && <p className="mf-dialog__subtitle">{subtitle}</p>}
        {children}
      </section>
    </div>
  );
}

interface ValueDialogProps {
  mode: "add" | "edit";
  initialName?: string;
  initialDescription?: string;
  /** Returns an error message to show under the name field, or null when the name is fine. */
  validateName: (name: string) => string | null;
  onSave: (name: string, description: string) => void;
  onClose: () => void;
}

/** "Edit Configuration Value" / "Add Configuration Value". */
export function ValueDialog({
  mode,
  initialName = "",
  initialDescription = "",
  validateName,
  onSave,
  onClose,
}: ValueDialogProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = validateName(name.trim());
    if (message) {
      setError(message);
      return;
    }
    onSave(name.trim(), description.trim());
  }

  return (
    <DialogShell
      title={mode === "add" ? "Add Configuration Value" : "Edit Configuration Value"}
      onClose={onClose}
    >
      <form className="mf-dialog__form" onSubmit={handleSubmit} noValidate>
        <label>
          <span>
            Name<b>*</b>
          </span>
          <input
            ref={nameRef}
            type="text"
            value={name}
            maxLength={80}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
          />
          {error && <small className="mf-dialog__error">{error}</small>}
        </label>
        <label>
          <span>Description</span>
          <textarea
            rows={3}
            placeholder="Enter description"
            value={description}
            maxLength={200}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <div className="mf-dialog__actions">
          <button type="button" className="is-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="is-primary">
            {mode === "add" ? "Add Value" : "Save Changes"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}

interface AddConfigurationDialogProps {
  validateName: (name: string) => string | null;
  onCreate: (name: string) => void;
  onClose: () => void;
}

/** "Add New Configuration" - creates a new, empty configuration category. */
export function AddConfigurationDialog({
  validateName,
  onCreate,
  onClose,
}: AddConfigurationDialogProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = validateName(name.trim());
    if (message) {
      setError(message);
      return;
    }
    onCreate(name.trim());
  }

  return (
    <DialogShell
      title="Add New Configuration"
      subtitle="Create a new configuration category."
      onClose={onClose}
    >
      <form className="mf-dialog__form" onSubmit={handleSubmit} noValidate>
        <label>
          <span>Configuration Name</span>
          <input
            ref={nameRef}
            type="text"
            placeholder="Enter configuration name"
            value={name}
            maxLength={60}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
          />
          {error && <small className="mf-dialog__error">{error}</small>}
        </label>
        <div className="mf-dialog__actions">
          <button type="button" className="is-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="is-primary">
            Create
          </button>
        </div>
      </form>
    </DialogShell>
  );
}

interface DeleteValueDialogProps {
  valueName: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** "Delete Configuration Value" - permanent, so the value is shown read-only for confirmation. */
export function DeleteValueDialog({
  valueName,
  onConfirm,
  onClose,
}: DeleteValueDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <DialogShell
      title="Delete Configuration Value"
      subtitle="This value will be permanently deleted. This action cannot be undone."
      onClose={onClose}
    >
      <div className="mf-dialog__form">
        <label>
          <span>Configuration Name</span>
          <input type="text" value={valueName} readOnly aria-readonly="true" />
        </label>
        <div className="mf-dialog__actions">
          <button
            ref={cancelRef}
            type="button"
            className="is-secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="button" className="is-primary" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </DialogShell>
  );
}
