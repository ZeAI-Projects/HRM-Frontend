import AnnouncementModal from "./AnnouncementModal";
import { CheckIcon, DocumentCheckIcon, TrashIcon } from "./announcementIcons";

/** "Confirm Publication" (also used as "Confirm Update") – icon, title, Cancel / action. */
export function ConfirmPublishModal({ title = "Confirm Publication", confirmLabel = "Publish", onConfirm, onCancel }) {
  return (
    <AnnouncementModal labelledBy="ann-confirm-title" width={420} onClose={onCancel}>
      <div className="ann-dialog">
        <span className="ann-dialog__icon" aria-hidden="true"><DocumentCheckIcon width={34} height={34} /></span>
        <h2 id="ann-confirm-title">{title}</h2>
        <div className="ann-dialog__actions">
          <button type="button" className="ann-btn ann-btn--soft" onClick={onCancel}>Cancel</button>
          <button type="button" className="ann-btn ann-btn--primary" onClick={onConfirm} autoFocus>{confirmLabel}</button>
        </div>
      </div>
    </AnnouncementModal>
  );
}

/** "Announcement Published" success popup. */
export function SuccessModal({ title, message, onClose }) {
  return (
    <AnnouncementModal labelledBy="ann-success-title" width={420} onClose={onClose}>
      <div className="ann-dialog">
        <span className="ann-dialog__icon ann-dialog__icon--success" aria-hidden="true"><CheckIcon width={34} height={34} /></span>
        <h2 id="ann-success-title">{title}</h2>
        <p>{message}</p>
        <div className="ann-dialog__actions">
          <button type="button" className="ann-btn ann-btn--primary" onClick={onClose} autoFocus>Got it</button>
        </div>
      </div>
    </AnnouncementModal>
  );
}

/** Confirmation before deleting an announcement. */
export function DeleteConfirmModal({ announcement, onConfirm, onCancel }) {
  return (
    <AnnouncementModal labelledBy="ann-delete-title" width={440} onClose={onCancel}>
      <div className="ann-dialog">
        <span className="ann-dialog__icon ann-dialog__icon--danger" aria-hidden="true"><TrashIcon width={30} height={30} /></span>
        <h2 id="ann-delete-title">Delete Announcement</h2>
        <p>
          Are you sure you want to delete <strong>{announcement.title}</strong>? This will remove it for all employees and cannot be undone.
        </p>
        <div className="ann-dialog__actions">
          <button type="button" className="ann-btn ann-btn--soft" onClick={onCancel} autoFocus>Cancel</button>
          <button type="button" className="ann-btn ann-btn--danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </AnnouncementModal>
  );
}
