import Modal from "../../ijp/components/Modal";

export default function TrainingCompletionModal({ onClose }) {
  return (
    <Modal
      className="training-completion-modal"
      title="Assessment Submitted!"
      hideHeader
      onClose={onClose}
      width={480}
    >
      <div className="ijp-success training-completion">
        <div className="ijp-success__icon">
          <span aria-hidden="true">✓</span>
        </div>
        <h2>Assessment Submitted!</h2>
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
