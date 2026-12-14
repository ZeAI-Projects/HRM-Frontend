import { useState } from "react";
import { ArrowLeftIcon } from "../../ijp/components/icons";
import TrainingCompletionModal from "../components/TrainingCompletionModal";
import TrainingDetailsModal from "../components/TrainingDetailsModal";
import TrainingFeedbackModal from "../components/TrainingFeedbackModal";
import TrainingTaskModal from "../components/TrainingTaskModal";
import Pagination from "../../ijp/components/Pagination";
import { MOCK_TRAINING_PROGRAMS } from "../services/mockTrainingData";
import "../styles/training.css";

const PROGRAMS_PER_PAGE = 10;
const INITIAL_COMPLETED_TASKS = { "api-testing": 2 };
const INITIAL_TASK_SUBMISSIONS = {
  "api-testing": {
    0: { selectedAnswer: String(MOCK_TRAINING_PROGRAMS[0].tasks[0].answer) },
    1: {
      response: MOCK_TRAINING_PROGRAMS[0].tasks[1].sampleResponse,
      supportingDocument:
        MOCK_TRAINING_PROGRAMS[0].tasks[1].sampleSupportingDocument,
    },
  },
};

export default function TrainingPage({ onBack }) {
  const [dialog, setDialog] = useState(null);
  const [page, setPage] = useState(1);
  const [completedTasks, setCompletedTasks] = useState(
    INITIAL_COMPLETED_TASKS,
  );
  const [taskSubmissions, setTaskSubmissions] = useState(
    INITIAL_TASK_SUBMISSIONS,
  );
  const [taskIndex, setTaskIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const totalPages = Math.max(
    1,
    Math.ceil(MOCK_TRAINING_PROGRAMS.length / PROGRAMS_PER_PAGE),
  );
  const visiblePrograms = MOCK_TRAINING_PROGRAMS.slice(
    (page - 1) * PROGRAMS_PER_PAGE,
    page * PROGRAMS_PER_PAGE,
  );

  function startTask(program, index) {
    if (index > (completedTasks[program.id] ?? 0)) return;
    setTaskIndex(index);
    setSelectedAnswer("");
    setSubmitted(false);
    setDialog({ type: "task", program });
  }

  function viewTaskSubmission(program, index) {
    if (index >= (completedTasks[program.id] ?? 0)) return;
    const task = program.tasks[index];
    const submission = taskSubmissions[program.id]?.[index] ??
      (task.type === "written"
        ? {
            response: task.sampleResponse ?? "",
            supportingDocument: task.sampleSupportingDocument ?? "",
          }
        : { selectedAnswer: String(task.answer) });
    setTaskIndex(index);
    setSelectedAnswer(submission.selectedAnswer ?? "");
    setSubmitted(Boolean(submission.selectedAnswer));
    setDialog({ type: "task", program, submission, editing: true });
  }

  function startProgram(program) {
    const done = completedTasks[program.id] ?? 0;
    if (done >= program.tasks.length) {
      viewTaskSubmission(program, program.tasks.length - 1);
      return;
    }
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
      setTaskSubmissions((current) => ({
        ...current,
        [program.id]: {
          ...current[program.id],
          [taskIndex]: responseSubmission,
        },
      }));
      setCompletedTasks((current) => ({
        ...current,
        [program.id]: Math.max(current[program.id] ?? 0, nextTask),
      }));
      setDialog(
        taskSubmissions[program.id]?.[taskIndex] || !program.tasks[taskIndex].feedback
          ? { type: "complete", program }
          : { type: "feedback", program, task: program.tasks[taskIndex] },
      );
      return;
    }
    if (selectedAnswer === "") return;
    setSubmitted(true);
  }

  function continueTraining() {
    const program = dialog.program;
    const nextTask = taskIndex + 1;
    setTaskSubmissions((current) => ({
      ...current,
      [program.id]: {
        ...current[program.id],
        [taskIndex]: { selectedAnswer },
      },
    }));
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

  function saveTaskSubmission(index, submission) {
    const program = dialog.program;
    setTaskSubmissions((current) => ({
      ...current,
      [program.id]: {
        ...current[program.id],
        [index]: submission,
      },
    }));
    setSelectedAnswer(submission.selectedAnswer ?? "");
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
          {visiblePrograms.map((program, index) => {
            const programNumber = (page - 1) * PROGRAMS_PER_PAGE + index + 1;
            return (
              <article
                className={`training-program training-program--${index % 4}`}
                key={program.id}
              >
                <div className="training-program__heading">
                  <span className="training-program__number">
                    {String(programNumber).padStart(2, "0")}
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
                    aria-label={`View details for ${program.title}`}
                    onClick={() => setDialog({ type: "details", program })}
                  >
                    View More
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          total={MOCK_TRAINING_PROGRAMS.length}
          pageSize={PROGRAMS_PER_PAGE}
          label="programmes"
          onChange={setPage}
        />
      </section>

      {dialog?.type === "details" && (
        <TrainingDetailsModal
          program={dialog.program}
          completed={completedTasks[dialog.program.id] ?? 0}
          onClose={() => setDialog(null)}
          onStart={() => startProgram(dialog.program)}
          onStartTask={(index) => startTask(dialog.program, index)}
          onViewSubmission={(index) => viewTaskSubmission(dialog.program, index)}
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
          submission={dialog.submission}
          startEditing={dialog.editing}
          onAnswer={setSelectedAnswer}
          onSubmit={submitAnswer}
          onSaveSubmission={saveTaskSubmission}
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
