import { useState } from "react";
import Modal from "../../ijp/components/Modal";

export default function TrainingFeedbackModal({
  program,
  task,
  onClose,
  modalTitle,
  teamTask,
  onSubmitFeedback,
}) {
  const feedback = teamTask?.feedback ?? task.feedback;
  const isEditableForm = Boolean(
    teamTask && teamTask.feedbackStatus !== "Reviewed" && onSubmitFeedback,
  );
  const [score, setScore] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const numeric = Number(score);
    if (score.trim() === "" || Number.isNaN(numeric) || numeric < 0 || numeric > 5) {
      setError("Please enter a valid score between 0 and 5.");
      return;
    }
    if (!message.trim()) {
      setError("Please enter detailed feedback.");
      return;
    }
    setError("");
    onSubmitFeedback?.({ score: numeric, message: message.trim() });
  }

  return (
    <Modal
      className="training-modal training-feedback-modal"
      title={modalTitle ?? `${program.title} - Feedback`}
      subtitle={task.title}
      onClose={onClose}
      width={600}
    >
      {isEditableForm ? (
        <form className="training-feedback training-feedback-form" onSubmit={handleSubmit} noValidate>
          <div className="training-feedback__details">
            <div>
              <span>Employee</span>
              <strong>{teamTask.employeeName}</strong>
            </div>
            <div>
              <span>Employee ID</span>
              <strong>{teamTask.employeeId}</strong>
            </div>
            <div>
              <span>Feedback status</span>
              <strong className="training-feedback__status training-feedback__status--pending">
                {teamTask.feedbackStatus}
              </strong>
            </div>
          </div>

          <label className="training-feedback-form__score-field">
            <span className="training-feedback-form__label">
              Score <i>*</i>
            </span>
            <div className="training-feedback-form__score-wrap">
              <input
                type="number"
                min={0}
                max={5}
                step={0.5}
                value={score}
                onChange={(event) => {
                  setScore(event.target.value);
                  setError("");
                }}
                aria-label="Score"
                required
              />
              <span>0 / 5</span>
            </div>
          </label>

          <label className="training-feedback-form__text-field">
            <span className="training-feedback-form__label">
              Feedback <i>*</i>
            </span>
            <div className="training-feedback-form__box">
              <strong>Detailed Feedback - {task.title}</strong>
              <textarea
                rows={5}
                maxLength={2000}
                placeholder="Enter the feedback"
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setError("");
                }}
                required
              />
              <span className="training-feedback-form__counter">
                {message.length} / 2000
              </span>
            </div>
          </label>

          {error && (
            <p className="ijp-error" role="alert">
              {error}
            </p>
          )}

          <div className="training-feedback-form__actions">
            <button type="submit" className="ijp-btn ijp-btn--primary">
              Submit
            </button>
          </div>
        </form>
      ) : feedback ? (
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
