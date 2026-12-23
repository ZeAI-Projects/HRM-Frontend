import Modal from "../../ijp/components/Modal";

// Only the first task's feedback can be opened; feedback for the later tasks stays disabled.
const FEEDBACK_ENABLED_TASK_COUNT = 1;

export default function TrainingDetailsModal({
  program,
  completed,
  hideProgress = false,
  headerActions,
  primaryLabel,
  onClose,
  onStart,
  onStartTask,
  onViewSubmission,
  onViewFeedback,
}) {
  const isComplete = completed >= program.tasks.length;
  const programmeStatus = isComplete
    ? "Completed"
    : completed > 0
      ? "In Progress"
      : "Available";
  return (
    <Modal
      className="training-modal training-details-modal"
      title={program.title}
      subtitle="Training programme · Programme details"
      headerActions={headerActions}
      onClose={onClose}
      width={920}
      footer={
        <>
          <button
            type="button"
            className="ijp-btn ijp-btn--soft"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="ijp-btn ijp-btn--primary"
            onClick={onStart}
          >
            {primaryLabel ?? (isComplete ? "Review Programme" : "Next Task")}
          </button>
        </>
      }
    >
      <div className="training-summary">
        <div>
          <strong>
            {program.category} · {program.level}
          </strong>
          <span>
            {program.detailTaskCount ?? program.modules.length} hands-on tasks ·{" "}
            Approximately {program.duration} ·{" "}
            {program.selfPaced ? "Self-paced" : "Instructor-led"}
          </span>
        </div>
        {!hideProgress && (
          <span
            className={`training-summary__status training-summary__status--${programmeStatus.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {programmeStatus}
          </span>
        )}
      </div>
      <section className="ijp-section">
        <h3>About this programme</h3>
        <p className="ijp-text">{program.description}</p>
      </section>
      <div className="training-details-grid">
        <section className="ijp-section">
          <h3>What you will learn</h3>
          <ul className="ijp-bullets">
            {program.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>
        {program.studyMaterials && (
          <section className="ijp-section training-materials">
            <h3>Study materials</h3>
            <p className="training-materials__sub">
              Resources for this programme
            </p>
            {program.studyMaterials.map((material) => (
              <div className="training-material" key={material.title}>
                <strong>
                  {material.type} · {material.title}
                </strong>
                <span className="training-material__action">
                  {material.action} ↗
                </span>
              </div>
            ))}
          </section>
        )}
      </div>
      <section className="ijp-section">
        <h3>Programme tasks</h3>
        <ol className="training-module-list">
          {(
            program.programmeTasks ??
            program.modules.map((title) => ({ title }))
          ).map((task, index) => {
            const rawStatus =
              (completed > 0
                ? index < completed
                  ? "Completed"
                  : index === completed
                    ? "In Progress"
                    : "Yet To Start"
                : task.status) ??
              (index === completed ? "In Progress" : "Yet To Start");
            const status =
              rawStatus === "Available" ? "Yet To Start" : rawStatus;
            const isCompleted = status === "Completed";
            const canViewFeedback =
              isCompleted && index < FEEDBACK_ENABLED_TASK_COUNT;
            return (
              <li className="training-module-list__item" key={task.title}>
                <span className="training-module-list__num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {!hideProgress && isCompleted ? (
                  <button
                    type="button"
                    className="training-module-list__title"
                    onClick={() => onViewSubmission(index)}
                    aria-label={`View submitted task: ${task.title}`}
                  >
                    {task.title}
                  </button>
                ) : (
                  <strong>{task.title}</strong>
                )}
                {!hideProgress && (
                  <>
                    <em
                      className={`training-task-status training-task-status--${status.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {status}
                    </em>
                    <button
                      type="button"
                      className="training-feedback-button"
                      onClick={() => onViewFeedback(index)}
                      disabled={!canViewFeedback}
                      aria-label={
                        canViewFeedback
                          ? `View feedback for ${task.title}`
                          : `Feedback is not available for ${task.title}`
                      }
                    >
                      View Feedback
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ol>
        {program.remainingModulesNote && (
          <p className="training-module-note">{program.remainingModulesNote}</p>
        )}
      </section>
    </Modal>
  );
}
