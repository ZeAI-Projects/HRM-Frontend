import Modal from "../../ijp/components/Modal";

export default function TrainingCompletionModal({
  onClose,
  title = "Assessment Submitted!",
  message = "Your responses and supporting documents have been successfully submitted. Your assessment is now complete.",
}) {
  return (
    <Modal
      className="training-completion-modal"
      title={title}
      hideHeader
      onClose={onClose}
      width={480}
    >
      <div className="ijp-success training-completion">
        <div className="ijp-success__icon">
          <span aria-hidden="true">✓</span>
        </div>
        <h2>{title}</h2>
        <p>{message}</p>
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
