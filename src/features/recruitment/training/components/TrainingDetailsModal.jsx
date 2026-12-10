import Modal from "../../ijp/components/Modal";

export default function TrainingDetailsModal({
  program,
  completed,
  onClose,
  onStart,
  onStartTask,
  onViewFeedback,
}) {
  const isComplete = completed >= program.tasks.length;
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
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="ijp-btn ijp-btn--primary"
            onClick={onStart}
          >
            {isComplete
              ? "Review Programme"
              : completed
                ? "Continue Programme"
                : "Start Programme"}
          </button>
        </>
      }
    >
      <div className="training-summary">
        <strong>
          {program.category} · {program.level}
        </strong>
        <span>
          {program.detailTaskCount ?? program.modules.length} hands-on tasks ·{" "}
          Approximately {program.duration} ·{" "}
          {program.selfPaced ? "Self-paced" : "Instructor-led"}
        </span>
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
            {program.studyMaterials.map((material) => (
              <div className="training-material" key={material.title}>
                <span className="training-material__type">{material.type}</span>
                <strong>{material.title}</strong>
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
            const status =
              (completed > 0
                ? index < completed
                  ? "Completed"
                  : index === completed
                    ? "In Progress"
                    : "Yet To Start"
                : task.status) ??
              (index === completed ? "In Progress" : "Yet To Start");
            return (
              <li className="training-module-list__item" key={task.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{task.title}</strong>
                <em
                  className={`training-task-status training-task-status--${status.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {status}
                </em>
                {status === "Completed" ? (
                  program.tasks[index]?.feedback && (
                    <button
                      type="button"
                      className="training-feedback-button"
                      onClick={() => onViewFeedback(index)}
                    >
                      View Feedback
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    className="training-feedback-button"
                    onClick={() => onStartTask(index)}
                  >
                    {status === "In Progress" ? "Next Task" : "Start Task"}
                  </button>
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
