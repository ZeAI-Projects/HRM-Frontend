import { useState } from "react";
import AnnouncementModal from "./AnnouncementModal";
import AnnouncementRichTextEditor from "./AnnouncementRichTextEditor";
import { CalendarIcon, CloseIcon } from "./announcementIcons";
import { announcementToHtml, hasContent } from "../utils/richText";

const TITLE_MAX = 120;

/** Create / edit form (Create Announcement design). `announcement` is passed when editing; `draft` restores unsaved values. */
export default function AnnouncementFormModal({ announcement, draft, onSubmit, onClose }) {
  const isEdit = Boolean(announcement);
  const [title, setTitle] = useState(draft?.title ?? announcement?.title ?? "");
  const [html, setHtml] = useState(draft?.descriptionHtml ?? (announcement ? announcementToHtml(announcement) : ""));
  const [submitted, setSubmitted] = useState(false);

  const titleError = !title.trim() ? "Announcement title is required." : "";
  const descriptionError = !hasContent(html) ? "Description is required." : "";

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (titleError || descriptionError) return;
    onSubmit({ title: title.trim(), descriptionHtml: html });
  }

  return (
    <AnnouncementModal labelledBy="ann-form-title" width={716} onClose={onClose} closeOnBackdrop={false} className="ann-modal--form">
      <form onSubmit={submit} noValidate className="ann-form">
        <header className="ann-form__header">
          <span className="ann-form__badge" aria-hidden="true"><CalendarIcon width={20} height={20} /></span>
          <h2 id="ann-form-title">{isEdit ? "Edit Announcement" : "Create Announcement"}</h2>
          <button type="button" className="ann-form__close" aria-label="Close" onClick={onClose}>
            <CloseIcon width={16} height={16} />
          </button>
        </header>

        <div className="ann-form__body">
          <div className="ann-field">
            <label htmlFor="ann-title">Announcement Title<i>*</i></label>
            <input
              id="ann-title"
              type="text"
              value={title}
              maxLength={TITLE_MAX}
              placeholder="Enter announcement title"
              aria-invalid={submitted && Boolean(titleError)}
              aria-describedby={submitted && titleError ? "ann-title-error" : undefined}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            {submitted && titleError && <p className="ann-field__error" id="ann-title-error" role="alert">{titleError}</p>}
          </div>

          <div className="ann-field">
            <label htmlFor="ann-description">Description<i>*</i></label>
            <AnnouncementRichTextEditor
              id="ann-description"
              initialHtml={html}
              placeholder="Write your announcement here..."
              invalid={submitted && Boolean(descriptionError)}
              describedBy={submitted && descriptionError ? "ann-description-error" : undefined}
              onChange={setHtml}
            />
            {submitted && descriptionError && <p className="ann-field__error" id="ann-description-error" role="alert">{descriptionError}</p>}
          </div>
        </div>

        <footer className="ann-form__footer">
          <button type="button" className="ann-btn ann-btn--soft" onClick={onClose}>Cancel</button>
          <button type="submit" className="ann-btn ann-btn--primary">{isEdit ? "Update" : "Publish"}</button>
        </footer>
      </form>
    </AnnouncementModal>
  );
}
