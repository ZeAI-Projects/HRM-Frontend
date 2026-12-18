import { useState } from "react";
import Modal from "@/features/recruitment/ijp/components/Modal";
import NoticeModal from "@/features/hrManager/recruitment/ijp/NoticeModal";
import RichTextEditor from "@/features/hrManager/recruitment/ijp/RichTextEditor";
import { CalendarIcon } from "@/features/recruitment/ijp/components/icons";
import { htmlToText } from "@/features/recruitment/ijp/utils/richText";
import "@/features/recruitment/ijp/styles/ijp.css";
import "@/features/recruitment/ijp/styles/manage.css";

const TITLE_MAX = 120;

function escapeHtml(text) {
  const el = document.createElement("div");
  el.textContent = text;
  return el.innerHTML;
}

/** Announcements written before rich text existed are plain text: show them as paragraphs in the editor. */
function plainToHtml(text) {
  return (text || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

const COPY = {
  create: {
    heading: "Create Announcement",
    submit: "Publish",
    confirmTitle: "Confirm Publication",
    confirmAction: "Publish",
    doneTitle: "Announcement Published",
    doneMessage: "Your announcement has been submitted.",
  },
  edit: {
    heading: "Edit Announcement",
    submit: "Save Changes",
    confirmTitle: "Confirm Changes",
    confirmAction: "Update",
    doneTitle: "Announcement Updated",
    doneMessage: "Your changes have been saved.",
  },
};

const FORM_ID = "announcement-form";

/**
 * HR Manager: create / edit an announcement.
 * Steps (from the designs): form -> "Confirm Publication" -> "Announcement Published".
 * Props: mode – 'create' | 'edit'; announcement – the one being edited; onSave({ title, html }) – async,
 * may throw with a user-facing message; onClose().
 */
export default function AnnouncementFlow({
  mode,
  announcement,
  onSave,
  onClose,
}) {
  const copy = COPY[mode];
  const [step, setStep] = useState("form"); // form | confirm | done
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [html, setHtml] = useState(
    announcement
      ? (announcement.descriptionHtml ?? plainToHtml(announcement.description))
      : "",
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");

  function submitForm(event) {
    event.preventDefault();
    const next = {};
    if (!title.trim()) next.title = "Announcement title is required.";
    if (!htmlToText(html)) next.description = "Description is required.";
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setSaveError("");
      setStep("confirm");
    }
  }

  async function confirm() {
    setBusy(true);
    setSaveError("");
    try {
      await onSave({ title: title.trim(), html });
      setStep("done");
    } catch (error) {
      setSaveError(error?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // The wrapper only supplies the shared design tokens / modal styles; modals are position: fixed.
  return (
    <div className="ijp ann-flow">
      {step === "form" && (
        <Modal
          width={720}
          onClose={onClose}
          title={
            <span className="ann-form__title">
              <span className="ann-form__icon" aria-hidden="true">
                <CalendarIcon width={20} height={20} />
              </span>
              {copy.heading}
            </span>
          }
          footer={
            <>
              <button
                type="button"
                className="ijp-btn ijp-btn--soft"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                form={FORM_ID}
                className="ijp-btn ijp-btn--primary"
              >
                {copy.submit}
              </button>
            </>
          }
        >
          <form
            id={FORM_ID}
            className="ann-form"
            onSubmit={submitForm}
            noValidate
          >
            <div className="ijp-field">
              <label className="ijp-label" htmlFor="announcement-title">
                Announcement Title<i> *</i>
              </label>
              <input
                id="announcement-title"
                className={`ijp-input${errors.title ? " has-error" : ""}`}
                value={title}
                maxLength={TITLE_MAX}
                placeholder="Enter announcement title"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={
                  errors.title ? "announcement-title-error" : undefined
                }
                onChange={(event) => {
                  setTitle(event.target.value);
                  setErrors((current) => ({ ...current, title: "" }));
                }}
                autoFocus
              />
              {errors.title && (
                <p
                  className="ijp-error"
                  id="announcement-title-error"
                  role="alert"
                >
                  {errors.title}
                </p>
              )}
            </div>
            <div className="ijp-field">
              <label className="ijp-label" htmlFor="announcement-description">
                Description<i> *</i>
              </label>
              <RichTextEditor
                id="announcement-description"
                initialHtml={html}
                placeholder="Write your announcement here..."
                invalid={Boolean(errors.description)}
                describedBy={
                  errors.description
                    ? "announcement-description-error"
                    : undefined
                }
                onChange={({ html: nextHtml }) => {
                  setHtml(nextHtml);
                  setErrors((current) => ({ ...current, description: "" }));
                }}
              />
              {errors.description && (
                <p
                  className="ijp-error"
                  id="announcement-description-error"
                  role="alert"
                >
                  {errors.description}
                </p>
              )}
            </div>
          </form>
        </Modal>
      )}

      {step === "confirm" && (
        <Modal
          hideHeader
          title={copy.confirmTitle}
          width={420}
          onClose={busy ? undefined : () => setStep("form")}
          closeOnBackdrop={!busy}
        >
          <div className="ann-confirm">
            <span className="ann-confirm__icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
            </span>
            <h2>{copy.confirmTitle}</h2>
            {saveError && (
              <p className="ijp-error" role="alert">
                {saveError}
              </p>
            )}
            <div className="ann-confirm__actions">
              <button
                type="button"
                className="ijp-btn ijp-btn--soft"
                onClick={() => setStep("form")}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ijp-btn ijp-btn--primary"
                onClick={confirm}
                disabled={busy}
                autoFocus
              >
                {busy ? "Please wait…" : copy.confirmAction}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {step === "done" && (
        <NoticeModal
          title={copy.doneTitle}
          message={copy.doneMessage}
          onClose={onClose}
        />
      )}
    </div>
  );
}
