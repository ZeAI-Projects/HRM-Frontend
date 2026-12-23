import Modal from '@/features/recruitment/ijp/components/Modal';
import '@/features/recruitment/ijp/styles/ijp.css';
import './manage.css';

/** Centered confirmation modal matching the default ZEKA confirmation layout. */
export default function ConfirmModal({ title, message, confirmLabel = 'Delete', confirmTone = 'danger', busy = false, error = '', onConfirm, onClose }) {
  const isPrimary = confirmTone === 'primary';
  return (
    <Modal
      className="ijpm-confirm-modal"
      title={title}
      hideHeader
      width={465}
      onClose={busy ? undefined : onClose}
      closeOnBackdrop={!busy}
    >
      <div className="ijpm-confirm">
        <span
          className={`ijpm-confirm__icon ${isPrimary ? 'ijpm-confirm__icon--primary' : 'ijpm-confirm__icon--danger'}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="21.5" stroke="currentColor" strokeWidth="1.8" />
            <path d="M24 13v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="24" cy="33" r="1.4" fill="currentColor" />
          </svg>
        </span>
        <h2>{title}</h2>
        <p className="ijpm-confirm__text">{message}</p>
        {error && <p className="ijp-error" role="alert">{error}</p>}
        <div className="ijpm-confirm__actions">
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className={`ijp-btn ${isPrimary ? 'ijp-btn--primary' : 'ijpm-btn--danger'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
