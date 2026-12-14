import { useRef, useState } from "react";
import Modal from "../../ijp/components/Modal";

export default function TrainingTaskModal({
  program,
  taskIndex,
  selectedAnswer,
  submitted,
  submission,
  onAnswer,
  onSubmit,
  onSaveSubmission,
  onContinue,
  onClose,
  onBack,
  startEditing = false,
}) {
  const task = program.tasks[taskIndex];
  const isWrittenResponse = task.type === "written";
  const [response, setResponse] = useState(submission?.response ?? "");
  const [supportingDocument, setSupportingDocument] = useState(
    submission?.supportingDocument ?? "",
  );
  const [editingSavedSubmission, setEditingSavedSubmission] =
    useState(!submission || startEditing);
  const fileInputRef = useRef(null);
  const taskCount = program.detailTaskCount ?? program.tasks.length;
  const progress = Math.round(((taskIndex + 1) / taskCount) * 100);
  const isCorrect = Number(selectedAnswer) === task.answer;
  const isReadOnly = Boolean(submission) && !editingSavedSubmission;

  function handleSubmit(event) {
    if (submission) {
      event.preventDefault();
      onSaveSubmission(taskIndex, {
        response,
        supportingDocument,
        selectedAnswer,
      });
      setEditingSavedSubmission(false);
      return;
    }

    if (isWrittenResponse) {
      onSubmit(event, { response, supportingDocument });
    } else {
      onSubmit(event);
    }
  }

  function cancelSavedEdit() {
    setResponse(submission?.response ?? "");
    setSupportingDocument(submission?.supportingDocument ?? "");
    onAnswer(submission?.selectedAnswer ?? "");
    setEditingSavedSubmission(false);
  }

  const footer = submission ? (
    editingSavedSubmission ? (
      <>
        <button
          type="button"
          className="ijp-btn ijp-btn--soft"
          onClick={cancelSavedEdit}
        >
          Cancel
        </button>
        <button
          type="submit"
          form="training-task-form"
          className="ijp-btn ijp-btn--primary"
          disabled={
            isWrittenResponse ? !response.trim() : selectedAnswer === ""
          }
        >
          Save Changes
        </button>
      </>
    ) : (
      <button
        type="button"
        className="ijp-btn ijp-btn--soft ijp-btn--edit"
        onClick={() => setEditingSavedSubmission(true)}
      >
        Edit
      </button>
    )
  ) : (
    <>
      <button type="button" className="ijp-btn ijp-btn--soft" onClick={onBack}>
        Cancel
      </button>
      {!submitted ? (
        <button
          type="submit"
          form="training-task-form"
          className="ijp-btn ijp-btn--primary"
          disabled={
            isWrittenResponse ? !response.trim() : selectedAnswer === ""
          }
        >
          {isWrittenResponse ? "Submit" : "Submit Answer"}
        </button>
      ) : (
        <button
          type="button"
          className="ijp-btn ijp-btn--primary"
          onClick={onContinue}
        >
          {taskIndex === program.tasks.length - 1
            ? "Complete Programme"
            : "Next Task"}
        </button>
      )}
    </>
  );

  return (
    <Modal
      className="training-question-modal"
      overlayClassName="training-question-overlay"
      title={program.title}
      subtitle="Training programme · Programme details"
      onClose={onClose}
      width={896}
    >
      <div className="training-task-progress">
        <div className="training-task-progress__label">
          <strong>
            Task {taskIndex + 1} of {taskCount}
          </strong>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="training-progress__track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="training-task-card">
        <div className="training-task-card__content">
          <form
            id="training-task-form"
            className="training-question"
            onSubmit={handleSubmit}
          >
            <span className="ijp-chip ijp-chip--purple">
              TASK {String(taskIndex + 1).padStart(2, "0")}
            </span>
            <h3>{task.title}</h3>
            <p className="training-question__meta">
              {task.level} · {task.category}
            </p>
            <div className="training-question__prompt">
              <strong>Task Question</strong>
              <p>{task.question}</p>
            </div>
            {isWrittenResponse ? (
              <>
                <section className="training-task-description">
                  <h4>Description</h4>
                  <p>{task.description}</p>
                </section>
                <section className="training-expected-outcomes">
                  <h4>Expected Outcome</h4>
                  <ul>
                    {task.expectedOutcomes.map((outcome) => (
                      <li key={outcome}>{outcome}</li>
                    ))}
                  </ul>
                </section>
                <div className="training-response-field">
                  <label htmlFor="training-response">
                    Your Understanding{" "}
                    {!isReadOnly && <strong aria-hidden="true">*</strong>}
                  </label>
                  <div className="training-response-field__box">
                    <textarea
                      id="training-response"
                      value={response}
                      onChange={(event) => setResponse(event.target.value)}
                      disabled={isReadOnly}
                      maxLength={2000}
                      placeholder={task.responsePlaceholder}
                      required
                    />
                    {!isReadOnly && (
                      <span className="training-response-field__counter">
                        {response.length} / 2000
                      </span>
                    )}
                  </div>
                </div>
                <div className="training-document-field">
                  <label htmlFor="training-document">
                    Supporting Document / Link
                  </label>
                  <div className="training-document-field__control">
                    <span
                      className="training-document-field__icon"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                    <input
                      id="training-document"
                      type="text"
                      value={supportingDocument}
                      onChange={(event) =>
                        setSupportingDocument(event.target.value)
                      }
                      disabled={isReadOnly}
                      placeholder={task.supportingDocumentPlaceholder}
                    />
                    <button
                      type="button"
                      aria-label="Upload supporting file"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isReadOnly}
                    >
                      +
                    </button>
                    <input
                      ref={fileInputRef}
                      className="training-document-field__file"
                      type="file"
                      onChange={(event) =>
                        setSupportingDocument(
                          event.target.files?.[0]?.name ?? "",
                        )
                      }
                      disabled={isReadOnly}
                    />
                  </div>
                </div>
              </>
            ) : (
              <fieldset className="training-answer-options">
                <legend>Select one answer</legend>
                {task.options.map((option, index) => (
                  <label
                    className={`training-answer-option${Number(selectedAnswer) === index ? " is-selected" : ""}`}
                    key={option}
                  >
                    <input
                      type="radio"
                      name="training-answer"
                      value={index}
                      checked={
                        selectedAnswer !== "" &&
                        Number(selectedAnswer) === index
                      }
                      onChange={(event) => onAnswer(event.target.value)}
                      disabled={isReadOnly || (submitted && !submission)}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {submitted && !submission && (
              <div
                className={`training-answer-feedback${isCorrect ? " is-correct" : " is-incorrect"}`}
                role="status"
              >
                <strong>{isCorrect ? "Correct answer" : "Not quite"}</strong>
                <p>{task.explanation}</p>
              </div>
            )}
          </form>
        </div>
        <div className="training-task-card__footer">{footer}</div>
      </div>
    </Modal>
  );
}
