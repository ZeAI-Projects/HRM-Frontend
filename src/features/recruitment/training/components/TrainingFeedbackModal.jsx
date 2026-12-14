import Modal from "../../ijp/components/Modal";

export default function TrainingFeedbackModal({ program, task, onClose }) {
  const { feedback } = task;

  return (
    <Modal
      className="training-modal training-feedback-modal"
      title={`${program.title} - Feedback`}
      subtitle={task.title}
      onClose={onClose}
      width={600}
    >
      {feedback ? (
        <div className="training-feedback">
          <div className="training-feedback__details">
            <div>
              <span>Employee</span>
              <strong>{feedback.employeeName}</strong>
            </div>
            <div>
              <span>Employee ID</span>
              <strong>{feedback.employeeId}</strong>
            </div>
            <div>
              <span>Feedback status</span>
              <strong className="training-feedback__status">
                {feedback.status}
              </strong>
            </div>
            <div>
              <span>Feedback By</span>
              <strong>{feedback.reviewer}</strong>
            </div>
            <div>
              <span>Submitted on</span>
              <strong>{feedback.submittedOn}</strong>
            </div>
          </div>
          <div className="training-feedback__score">
            <div>
              <span>Score</span>
              <strong>
                {feedback.score} / {feedback.scoreOutOf}{" "}
                <span aria-label="star rating">★</span>
              </strong>
            </div>
            <span>{feedback.scorePercent}% score</span>
          </div>
          <section className="training-feedback__section">
            <h3>Feedback</h3>
            <div className="training-feedback__message">
              <strong>{feedback.title}</strong>
              <p>{feedback.message}</p>
            </div>
          </section>
        </div>
      ) : (
        <section className="training-feedback__section">
          <h3>Feedback</h3>
          <div className="training-feedback__message">
            <strong>Feedback pending</strong>
            <p>
              Your task is complete. Feedback has not been provided yet.
            </p>
          </div>
        </section>
      )}
    </Modal>
  );
}
