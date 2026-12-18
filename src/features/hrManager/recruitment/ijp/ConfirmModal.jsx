import Modal from '@/features/recruitment/ijp/components/Modal';

/** Confirmation before a destructive action. Shows the failure inline and stays open so it can be retried. */
export default function ConfirmModal({ title, message, confirmLabel = 'Delete', busy = false, error = '', onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      width={460}
      onClose={busy ? undefined : onClose}
      closeOnBackdrop={!busy}
      footer={(
        <>
          <button type="button" className="ijp-btn ijp-btn--soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className="ijp-btn ijpm-btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait…' : confirmLabel}
          </button>
        </>
      )}
    >
      <p className="ijpm-confirm__text">{message}</p>
      {error && <p className="ijp-error" role="alert">{error}</p>}
    </Modal>
  );
}
