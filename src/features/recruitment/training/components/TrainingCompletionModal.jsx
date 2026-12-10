import Modal from "../../ijp/components/Modal";

export default function TrainingCompletionModal({ onClose }) {
  return (
    <Modal title="Assessment Submitted!" onClose={onClose} width={600}>
      <div className="ijp-success">
        <div className="ijp-success__icon">
          <span aria-hidden="true">✓</span>
        </div>
        <p>
          Your responses and supporting documents have been successfully
          submitted. Your assessment is now complete.
        </p>
        <button
          type="button"
          className="ijp-btn ijp-btn--primary"
          onClick={onClose}
        >
          Got it
        </button>
      </div>
    </Modal>
  );
}
