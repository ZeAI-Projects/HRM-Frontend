import { useRef, useState } from "react";
import Modal from "../../ijp/components/Modal";

export default function TrainingTaskModal({
  program,
  taskIndex,
  selectedAnswer,
  submitted,
  onAnswer,
  onSubmit,
  onContinue,
  onClose,
  onBack,
}) {
  const task = program.tasks[taskIndex];
  const isWrittenResponse = task.type === "written";
  const [response, setResponse] = useState("");
  const [supportingDocument, setSupportingDocument] = useState("");
  const fileInputRef = useRef(null);
  const progress = (taskIndex / Math.max(program.tasks.length - 1, 1)) * 100;
  const isCorrect = Number(selectedAnswer) === task.answer;

  return (
    <Modal
      title={program.title}
      subtitle="Training programme · Programme details"
      onClose={onClose}
      width={920}
      footer={
        <>
          <button
            type="button"
            className="ijp-btn ijp-btn--soft"
            onClick={onBack}
          >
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
      }
    >
      <div className="training-task-progress">
        <div className="training-task-progress__label">
          <strong>
            Task {taskIndex + 1} of {program.tasks.length}
          </strong>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="training-progress__track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <form
        id="training-task-form"
        className="training-question"
        onSubmit={(event) => {
          if (isWrittenResponse) {
            onSubmit(event, { response, supportingDocument });
          } else {
            onSubmit(event);
          }
        }}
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
            <p className="training-task-description">{task.description}</p>
            <section className="training-expected-outcomes">
              <h4>Expected outcomes</h4>
              <ul>
                {task.expectedOutcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
            </section>
            <label
              className="training-response-field"
              htmlFor="training-response"
            >
              <span>
                Your Understanding <strong>*</strong>
              </span>
              <textarea
                id="training-response"
                value={response}
                onChange={(event) => setResponse(event.target.value)}
                maxLength={2000}
                placeholder={task.responsePlaceholder}
                required
              />
              <span className="training-response-field__counter">
                {response.length}/2000
              </span>
            </label>
            <div className="training-document-field">
              <label htmlFor="training-document">
                Supporting Document / Link
              </label>
              <div className="training-document-field__control">
                <span aria-hidden="true">↗</span>
                <input
                  id="training-document"
                  type="text"
                  value={supportingDocument}
                  onChange={(event) =>
                    setSupportingDocument(event.target.value)
                  }
                  placeholder={task.supportingDocumentPlaceholder}
                />
                <button
                  type="button"
                  aria-label="Upload supporting file"
                  onClick={() => fileInputRef.current?.click()}
                >
                  +
                </button>
                <input
                  ref={fileInputRef}
                  className="training-document-field__file"
                  type="file"
                  onChange={(event) =>
                    setSupportingDocument(event.target.files?.[0]?.name ?? "")
                  }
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
                    selectedAnswer !== "" && Number(selectedAnswer) === index
                  }
                  onChange={(event) => onAnswer(event.target.value)}
                  disabled={submitted}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        )}
        {submitted && (
          <div
            className={`training-answer-feedback${isCorrect ? " is-correct" : " is-incorrect"}`}
            role="status"
          >
            <strong>{isCorrect ? "Correct answer" : "Not quite"}</strong>
            <p>{task.explanation}</p>
          </div>
        )}
      </form>
    </Modal>
  );
}
