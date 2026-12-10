import { useState } from "react";
import { CloseIcon } from "@/assets/icons";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg"];

function formatFileSize(size) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1024))} KB`;
}

function getFileDetails(file) {
  const extension = file.name.split(".").pop()?.toUpperCase() || "FILE";
  return {
    format: extension === "JPEG" ? "JPG" : extension,
    size: formatFileSize(file.size),
    fileName: file.name,
    file,
  };
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7" />
    </svg>
  );
}

export default function ProfileDocumentsEditor({
  documents,
  onUploadResume,
  onReplaceDocument,
  onRemoveDocument,
}) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [uploadError, setUploadError] = useState("");

  function processFile(file, onSuccess, resumeOnly = false) {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    if (resumeOnly && extension !== "pdf") {
      setUploadError("Resume files must be PDF format.");
      return;
    }
    if (!resumeOnly && !ALLOWED_EXTENSIONS.includes(extension)) {
      setUploadError("Choose a PDF, PNG or JPG document.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setUploadError("File size must be 10 MB or less.");
      return;
    }
    setUploadError("");
    onSuccess(getFileDetails(file));
  }

  function downloadDocument(document) {
    if (!document.file) return;
    const url = URL.createObjectURL(document.file);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = document.fileName || document.name;
    link.click();
    URL.revokeObjectURL(url);
  }

  const hasResume = documents.some((document) => document.name === "Resume");

  return (
    <div className="profile-documents-manager">
      <div className="profile-documents-manager__content">
        <div className="profile-documents-manager__section-heading">
          <h3>Upload documents</h3>
          <span>{documents.length} documents</span>
        </div>

        {!hasResume && (
          <div
            className="profile-documents-manager__dropzone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              processFile(event.dataTransfer.files?.[0], onUploadResume, true);
            }}
          >
            <span className="profile-document-icon profile-document-icon--red">
              <DocumentIcon />
            </span>
            <div className="profile-documents-manager__upload-copy">
              <strong>Upload Resume document</strong>
              <p>Drag and drop your file here, or browse to select</p>
              <small>PDF · Maximum file size 10 MB</small>
            </div>
            <label
              className="profile-documents-manager__browse"
              htmlFor="profile-resume-upload"
            >
              Browse files
            </label>
            <input
              id="profile-resume-upload"
              className="profile-documents-manager__file-input"
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) => {
                processFile(event.target.files?.[0], onUploadResume, true);
                event.target.value = "";
              }}
            />
          </div>
        )}

        {uploadError && (
          <p className="profile-documents-manager__error" role="alert">
            {uploadError}
          </p>
        )}

        <div className="profile-documents-manager__list">
          {documents.map((document, index) => {
            const inputId = `profile-document-replace-${index}`;
            return (
              <article
                className="profile-document-row"
                key={`${document.name}-${index}`}
              >
                <span
                  className={`profile-document-icon profile-document-icon--${document.color}`}
                  aria-hidden="true"
                >
                  <DocumentIcon />
                </span>
                <div className="profile-document-row__body">
                  <strong>{document.name}</strong>
                  <p>
                    {document.format} · {document.size} · Uploaded{" "}
                    {document.uploaded}
                  </p>
                </div>
                <div className="profile-document-row__actions">
                  <button
                    type="button"
                    className="profile-document-row__preview"
                    onClick={() => setPreviewDocument(document)}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    className="profile-document-row__download"
                    aria-label={`Download ${document.name}`}
                    title={
                      document.file
                        ? `Download ${document.name}`
                        : "Download is unavailable for mock documents"
                    }
                    disabled={!document.file}
                    onClick={() => downloadDocument(document)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14" />
                    </svg>
                  </button>
                  <div className="profile-document-row__menu">
                    <button
                      type="button"
                      className="profile-document-row__more"
                      aria-label={`More actions for ${document.name}`}
                      aria-expanded={activeMenu === index}
                      aria-haspopup="menu"
                      onClick={() =>
                        setActiveMenu((current) =>
                          current === index ? null : index,
                        )
                      }
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="1.5" />
                        <circle cx="12" cy="12" r="1.5" />
                        <circle cx="12" cy="19" r="1.5" />
                      </svg>
                    </button>
                    {activeMenu === index && (
                      <div
                        className="profile-document-row__popover"
                        role="menu"
                      >
                        <input
                          id={inputId}
                          className="profile-documents-manager__file-input"
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(event) => {
                            processFile(event.target.files?.[0], (details) =>
                              onReplaceDocument(index, details),
                            );
                            event.target.value = "";
                            setActiveMenu(null);
                          }}
                        />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() =>
                            window.document.getElementById(inputId)?.click()
                          }
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onRemoveDocument(index);
                            setActiveMenu(null);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <footer className="profile-documents-manager__footer">
        <p>
          Select the more-actions menu to replace, rename or remove a document.
        </p>
        <button
          type="submit"
          className="profile-button profile-button--primary"
        >
          Done
        </button>
      </footer>

      {previewDocument && (
        <div
          className="profile-document-preview__backdrop"
          onClick={() => setPreviewDocument(null)}
        >
          <section
            className="profile-document-preview"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-document-preview-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="profile-document-preview__close"
              aria-label="Close preview"
              onClick={() => setPreviewDocument(null)}
            >
              <CloseIcon />
            </button>
            <span
              className={`profile-document-icon profile-document-icon--${previewDocument.color}`}
            >
              <DocumentIcon />
            </span>
            <h2 id="profile-document-preview-title">{previewDocument.name}</h2>
            <p>
              {previewDocument.format} · {previewDocument.size}
            </p>
            <div className="profile-document-preview__message">
              {previewDocument.file
                ? "The selected file is ready to preview after submission."
                : "Preview is unavailable for this mock document."}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
