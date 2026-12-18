import { useRef, useState } from "react";
import { ArrowLeftIcon, CloseIcon } from "@/assets/icons";
import { UploadTrayIcon } from "@/features/hrManager/recruitment/onboarding/components/icons";
import PolicyDocumentIcon from "@/features/policies/components/PolicyDocumentIcon";

const MAX_DESCRIPTION = 500;
const ACCEPTED_EXTENSIONS = ["pdf", "doc", "docx"];

function extensionOf(fileName) {
  const match = /\.([a-z0-9]+)$/i.exec(fileName);
  return match ? match[1].toLowerCase() : "";
}

function documentFromFile(file) {
  const ext = extensionOf(file.name);
  return {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    type: ext === "pdf" ? "PDF Document" : "Word Document",
    caption: "Uploaded attachment",
    url: URL.createObjectURL(file),
    isNew: true,
  };
}

/** Add New Policy / Edit Policy (HR Manager). `policy` is set when editing. */
export default function PolicyFormPage({ policy, policies, onBack, onSave }) {
  const isEdit = Boolean(policy);
  const [form, setForm] = useState({
    title: policy?.title ?? "",
    description: policy?.description ?? "",
  });
  const [documents, setDocuments] = useState(policy?.documents ?? []);
  const [submitted, setSubmitted] = useState(false);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef(null);

  const title = form.title.trim();
  const errors = {};
  if (!title) errors.title = "Enter the policy name.";
  else if (
    policies.some(
      (item) => item.id !== policy?.id && item.title.trim().toLowerCase() === title.toLowerCase(),
    )
  ) {
    errors.title = "A policy with this name already exists.";
  }
  if (documents.length === 0) errors.documents = "Upload the policy document.";
  const show = (key) => (submitted ? errors[key] : undefined);

  function chooseFile(file) {
    if (!file) return;
    if (!ACCEPTED_EXTENSIONS.includes(extensionOf(file.name))) {
      setFileError("Upload a PDF, DOC or DOCX file.");
      return;
    }
    setFileError("");
    // A new upload replaces the current attachment(s).
    setDocuments([documentFromFile(file)]);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    onSave({
      id: policy?.id ?? `policy-${Date.now()}`,
      title,
      description: form.description.trim(),
      documents: documents.map(({ isNew, ...rest }) => rest),
    });
  }

  const heading = isEdit ? "Edit Policy" : "Add New Policy";

  return (
    <div className="policies-page">
      <header className="policies-page__header">
        <button
          className="policies-page__back"
          type="button"
          onClick={onBack}
          aria-label="Back to policies"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{heading}</h1>
          <p>
            {isEdit
              ? "Review and update the existing company policy and its supporting document."
              : "Add a company policy and upload its supporting document."}
          </p>
        </div>
      </header>

      <form className="policy-form" onSubmit={handleSubmit} noValidate>
        <h2>Policy Details</h2>

        <div className="policy-field">
          <label htmlFor="policy-name">
            Policy Name <i aria-hidden="true">*</i>
          </label>
          <input
            id="policy-name"
            type="text"
            placeholder="Enter policy name"
            value={form.title}
            maxLength={100}
            aria-invalid={show("title") ? "true" : undefined}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          />
          {show("title") && (
            <small className="policy-field__error" role="alert">
              {errors.title}
            </small>
          )}
        </div>

        <div className="policy-field">
          <label htmlFor="policy-description">Brief Description</label>
          <div className="policy-textarea">
            <textarea
              id="policy-description"
              rows={4}
              maxLength={MAX_DESCRIPTION}
              placeholder="Enter a brief description of the policy"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
            <span className="policy-textarea__count" aria-live="polite">
              {form.description.length} / {MAX_DESCRIPTION}
            </span>
          </div>
        </div>

        <div className="policy-field">
          <span className="policy-field__label" id="policy-upload-label">
            Upload Policy Document <i aria-hidden="true">*</i>
          </span>
          <div
            className={`policy-upload${dragging ? " is-dragging" : ""}${
              show("documents") ? " has-error" : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              chooseFile(event.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.doc,.docx"
              hidden
              aria-label="Upload policy document"
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className="policy-upload__trigger"
              aria-labelledby="policy-upload-label"
              onClick={() => fileInput.current?.click()}
            >
              <span className="policy-upload__icon" aria-hidden="true">
                <UploadTrayIcon />
              </span>
              <strong>{isEdit ? "Replace policy document" : "Upload policy document"}</strong>
              <span>
                {isEdit
                  ? "Upload a new document to replace the current attachment"
                  : "Attach the relevant policy document"}
              </span>
              <small>Supported formats: PDF, DOC, DOCX</small>
            </button>

            {documents.length > 0 && (
              <ul className="policy-upload__files">
                {documents.map((doc) => (
                  <li key={doc.id}>
                    <span className="policy-upload__file-icon" aria-hidden="true">
                      <PolicyDocumentIcon />
                    </span>
                    <div>
                      <strong>{doc.name}</strong>
                      <span>
                        {doc.isNew ? "New attachment" : "Existing attachment"} -{" "}
                        {doc.type === "PDF Document" ? "PDF" : "Word"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="policy-upload__remove"
                      aria-label={`Remove ${doc.name}`}
                      onClick={() =>
                        setDocuments((current) => current.filter((item) => item.id !== doc.id))
                      }
                    >
                      <CloseIcon />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {(fileError || show("documents")) && (
            <small className="policy-field__error" role="alert">
              {fileError || errors.documents}
            </small>
          )}
        </div>

        <div className="policy-form__footer">
          <p>Policy content and uploaded document are illustrative. No policy rules are included.</p>
          <div className="policy-form__actions">
            <button type="button" className="policy-btn policy-btn--soft" onClick={onBack}>
              Cancel
            </button>
            <button type="submit" className="policy-btn policy-btn--primary">
              {isEdit ? "Save Changes" : "Publish Policy"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
