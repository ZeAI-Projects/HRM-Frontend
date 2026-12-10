import { useState } from "react";
import { ArrowLeftIcon } from "../../ijp/components/icons";
import TrainingCompletionModal from "../components/TrainingCompletionModal";
import TrainingDetailsModal from "../components/TrainingDetailsModal";
import TrainingFeedbackModal from "../components/TrainingFeedbackModal";
import TrainingTaskModal from "../components/TrainingTaskModal";
import { MOCK_TRAINING_PROGRAMS } from "../services/mockTrainingData";
import "../styles/training.css";

export default function TrainingPage({ onBack }) {
  const [dialog, setDialog] = useState(null);
  const [completedTasks, setCompletedTasks] = useState({});
  const [taskIndex, setTaskIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function startTask(program, index) {
    setTaskIndex(index);
    setSelectedAnswer("");
    setSubmitted(false);
    setDialog({ type: "task", program });
  }

  function startProgram(program) {
    const done = completedTasks[program.id] ?? 0;
    const inProgressTask =
      program.programmeTasks?.findIndex(
        ({ status }) => status === "In Progress",
      ) ?? 0;
    const nextTask = done || Math.max(inProgressTask, 0);
    startTask(program, Math.min(nextTask, program.tasks.length - 1));
  }

  function viewTaskFeedback(program, index) {
    const task = program.tasks[index];
    if (!task.feedback) return;
    setDialog({ type: "feedback", program, task });
  }

  function submitAnswer(event, responseSubmission) {
    event.preventDefault();
    if (responseSubmission) {
      if (!responseSubmission.response.trim()) return;
      const program = dialog.program;
      const nextTask = taskIndex + 1;
      setCompletedTasks((current) => ({
        ...current,
        [program.id]: Math.max(current[program.id] ?? 0, nextTask),
      }));
      setDialog({ type: "complete", program });
      return;
    }
    if (selectedAnswer === "") return;
    setSubmitted(true);
  }

  function continueTraining() {
    const program = dialog.program;
    const nextTask = taskIndex + 1;
    setCompletedTasks((current) => ({
      ...current,
      [program.id]: Math.max(current[program.id] ?? 0, nextTask),
    }));

    if (nextTask >= program.tasks.length) {
      setDialog({ type: "complete", program });
      return;
    }

    setTaskIndex(nextTask);
    setSelectedAnswer("");
    setSubmitted(false);
  }

  return (
    <div className="ijp training-page">
      <header className="ijp-header">
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">Intern Training</h1>
          <p className="ijp-header__sub">
            Explore learning programmes to develop your skills and grow your
            career.
          </p>
        </div>
      </header>

      <section
        className="training-catalog ijp-card"
        aria-labelledby="training-catalog-title"
      >
        <div className="training-catalog__heading">
          <h2 id="training-catalog-title" className="ijp-card__title">
            Available programmes
          </h2>
        </div>
        <div className="training-program-grid">
          {MOCK_TRAINING_PROGRAMS.map((program, index) => {
            return (
              <article
                className={`training-program training-program--${index % 4}`}
                key={program.id}
              >
                <div className="training-program__heading">
                  <span className="training-program__number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{program.title}</h3>
                    <p>
                      {program.category} · {program.itemCount}{" "}
                      {program.itemUnit} · {program.duration}
                    </p>
                  </div>
                </div>
                <div className="training-program__meta">
                  <span className="ijp-chip ijp-chip--purple">
                    {program.level}
                  </span>
                </div>
                <div className="training-program__actions">
                  <button
                    type="button"
                    className="ijp-btn ijp-btn--soft"
                    onClick={() => setDialog({ type: "details", program })}
                  >
                    View More
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {dialog?.type === "details" && (
        <TrainingDetailsModal
          program={dialog.program}
          completed={completedTasks[dialog.program.id] ?? 0}
          onClose={() => setDialog(null)}
          onStart={() => startProgram(dialog.program)}
          onStartTask={(index) => startTask(dialog.program, index)}
          onViewFeedback={(index) => viewTaskFeedback(dialog.program, index)}
        />
      )}
      {dialog?.type === "task" && (
        <TrainingTaskModal
          key={`${dialog.program.id}-${taskIndex}`}
          program={dialog.program}
          taskIndex={taskIndex}
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          onAnswer={setSelectedAnswer}
          onSubmit={submitAnswer}
          onContinue={continueTraining}
          onClose={() => setDialog(null)}
          onBack={() => setDialog({ type: "details", program: dialog.program })}
        />
      )}
      {dialog?.type === "feedback" && (
        <TrainingFeedbackModal
          program={dialog.program}
          task={dialog.task}
          onClose={() =>
            setDialog({ type: "details", program: dialog.program })
          }
        />
      )}
      {dialog?.type === "complete" && (
        <TrainingCompletionModal
          onClose={() =>
            setDialog({ type: "details", program: dialog.program })
          }
        />
      )}
    </div>
  );
}
