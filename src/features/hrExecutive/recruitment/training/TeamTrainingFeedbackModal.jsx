import Modal from "@/features/recruitment/ijp/components/Modal";
import { formatDate } from "@/features/recruitment/ijp/utils/formatters";

/** One employee's task feedback, as seen by HR (design 79-10). Reuses the learner modal's styles. */
export default function TeamTrainingFeedbackModal({ program, row, onClose }) {
  const { feedback } = row;
  const pendingMessage =
    row.status === "Submitted"
      ? "The task has been submitted and is waiting for the reviewer's feedback."
      : "Feedback has not been provided yet.";

  return (
    <Modal
      className="training-modal training-feedback-modal"
      title={`${program.title} - ${row.employeeName} · Feedback`}
      subtitle={row.task}
      onClose={onClose}
      width={600}
    >
      <div className="training-feedback">
        <div className="training-feedback__details">
          <div>
            <span>Employee</span>
            <strong>{row.employeeName}</strong>
          </div>
          <div>
            <span>Employee ID</span>
            <strong>{row.employeeId}</strong>
          </div>
          <div>
            <span>Feedback status</span>
            <strong className={row.status === "Reviewed" ? "training-feedback__status" : undefined}>{row.status}</strong>
          </div>
          <div>
            <span>Feedback By</span>
            <strong>{feedback?.reviewer ?? row.reportsTo}</strong>
          </div>
          <div>
            <span>Submitted on</span>
            <strong>{formatDate(row.submittedOn)}</strong>
          </div>
        </div>

        {feedback && (
          <div className="training-feedback__score">
            <div>
              <span>Score</span>
              <strong>
                {feedback.score} / {feedback.scoreOutOf} <span aria-label="star rating">★</span>
              </strong>
            </div>
            <span>{feedback.scorePercent}% score</span>
          </div>
        )}

        <section className="training-feedback__section">
          <h3>Feedback</h3>
          <div className="training-feedback__message">
            <strong>{feedback?.title ?? "Feedback pending"}</strong>
            <p>{feedback?.message ?? pendingMessage}</p>
          </div>
        </section>
      </div>
    </Modal>
  );
}
