import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  CloseIcon,
  PlusIcon,
} from "@/features/recruitment/ijp/components/icons";
import ConfirmModal from "@/features/hrManager/recruitment/ijp/ConfirmModal";
import { RequestSubmissionModal } from "@/features/requests/components/RequestActionModals";
import "@/features/requests/styles/requestModals.css";
import "@/features/recruitment/ijp/styles/ijp.css";
import "@/features/hrManager/recruitment/ijp/manage.css";
import "./createTraining.css";

const CATEGORIES = [
  "Software testing",
  "Data skills",
  "Communication",
  "Project delivery",
  "Security essentials",
  "Financial modelling",
  "Innovation",
  "Writing",
  "Cloud computing",
  "People leadership",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const ITEM_UNITS = ["modules", "lessons", "sessions"];
const MATERIAL_TYPES = ["PDF", "LINK"];

const createEmptyTask = () => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title: "",
  category: "",
  level: "Beginner",
  description: "",
  expectedOutcomesText: "",
});

const createEmptyMaterial = () => ({
  id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  type: "PDF",
  title: "",
  action: "View",
});

function tasksFromProgram(program) {
  if (!program?.tasks?.length) return [createEmptyTask()];
  return program.tasks.map((task, idx) => ({
    id: `task-edit-${idx}-${task.title}`,
    title: task.title ?? "",
    category: task.category ?? "",
    level: task.level ?? "Beginner",
    description: task.description ?? task.question ?? "",
    expectedOutcomesText: Array.isArray(task.expectedOutcomes)
      ? task.expectedOutcomes.join("\n")
      : "",
  }));
}

function materialsFromProgram(program) {
  if (!program?.studyMaterials?.length) return [createEmptyMaterial()];
  return program.studyMaterials.map((mat, idx) => ({
    id: `mat-edit-${idx}-${mat.title}`,
    type: mat.type ?? "PDF",
    title: mat.title ?? "",
    action: mat.action ?? (mat.type === "LINK" ? "Open" : "View"),
  }));
}

export default function CreateProgramPage({
  mode = "create",
  initialProgram = null,
  onBack,
  onCreated,
}) {
  const isEdit = mode === "edit" && Boolean(initialProgram);

  const categoryOptions = useMemo(() => {
    if (!initialProgram?.category || CATEGORIES.includes(initialProgram.category)) {
      return CATEGORIES;
    }
    return [initialProgram.category, ...CATEGORIES];
  }, [initialProgram?.category]);

  const [title, setTitle] = useState(initialProgram?.title ?? "");
  const [category, setCategory] = useState(
    initialProgram?.category ?? CATEGORIES[0],
  );
  const [level, setLevel] = useState(initialProgram?.level ?? "Intermediate");
  const [deliveryMode, setDeliveryMode] = useState(
    initialProgram?.selfPaced === false ? "instructor-led" : "self-paced",
  );
  const [duration, setDuration] = useState(initialProgram?.duration ?? "");
  const [itemUnit, setItemUnit] = useState(initialProgram?.itemUnit ?? "modules");
  const [itemCount, setItemCount] = useState(
    initialProgram?.itemCount != null
      ? String(initialProgram.itemCount)
      : initialProgram?.tasks?.length
        ? String(initialProgram.tasks.length)
        : "",
  );
  const [description, setDescription] = useState(
    initialProgram?.description ?? "",
  );
  const [outcomes, setOutcomes] = useState(
    initialProgram?.outcomes?.length ? initialProgram.outcomes : [""],
  );
  const [materials, setMaterials] = useState(() =>
    materialsFromProgram(initialProgram),
  );
  const [tasks, setTasks] = useState(() => tasksFromProgram(initialProgram));
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedProgram, setSavedProgram] = useState(null);

  function clearError(key) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function updateOutcome(index, value) {
    setOutcomes((prev) => prev.map((item, i) => (i === index ? value : item)));
    clearError("outcomes");
  }

  function removeOutcome(index) {
    if (outcomes.length <= 1) return;
    setOutcomes((prev) => prev.filter((_, i) => i !== index));
  }

  function updateMaterial(index, patch) {
    setMaterials((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function updateTask(index, patch) {
    setTasks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    clearError(`task-${index}`);
  }

  function validate() {
    const next = {};
    if (!title.trim()) next.title = "Enter a programme title.";
    if (!duration.trim()) {
      next.duration = "Enter an approximate duration (e.g. 4 hours).";
    }
    const parsedCount = Number(itemCount);
    if (!itemCount.trim() || !Number.isInteger(parsedCount) || parsedCount < 1) {
      next.itemCount = "Enter a valid number of items (minimum 1).";
    }
    if (!description.trim()) {
      next.description = "Enter an overview describing this programme.";
    }
    if (!outcomes.some((item) => item.trim())) {
      next.outcomes = "Add at least one learning outcome.";
    }
    tasks.forEach((task, index) => {
      if (!task.title.trim() || !task.description.trim()) {
        next[`task-${index}`] = "Each task requires a title and instructions.";
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    setConfirmOpen(true);
  }

  function confirmPublish() {
    const cleanOutcomes = outcomes.map((o) => o.trim()).filter(Boolean);
    const cleanMaterials = materials
      .filter((m) => m.title.trim())
      .map((m) => ({
        type: m.type,
        title: m.title.trim(),
        action: m.action || (m.type === "LINK" ? "Open" : "View"),
      }));

    const cleanTasks = tasks.map((t, index) => {
      const existingTask = initialProgram?.tasks?.[index];
      const expected = t.expectedOutcomesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      return {
        ...(existingTask ?? {}),
        title: t.title.trim(),
        level: t.level,
        category: t.category.trim() || category,
        type: existingTask?.type ?? "written",
        question: t.description.trim(),
        description: t.description.trim(),
        expectedOutcomes:
          expected.length > 0
            ? expected
            : ["Complete the assigned task and attach your deliverable."],
        responsePlaceholder:
          existingTask?.responsePlaceholder ??
          "Describe your approach, findings, and completed work...",
        supportingDocumentPlaceholder:
          existingTask?.supportingDocumentPlaceholder ??
          "Paste your document link or upload supporting file...",
      };
    });

    const parsedCount = Number(itemCount) || cleanTasks.length;
    const nextProgram = {
      ...(initialProgram ?? {}),
      id: initialProgram?.id ?? `prog-${Date.now()}`,
      title: title.trim(),
      category,
      level,
      duration: duration.trim(),
      selfPaced: deliveryMode === "self-paced",
      itemCount: parsedCount,
      detailTaskCount: cleanTasks.length,
      itemUnit,
      description: description.trim(),
      outcomes: cleanOutcomes,
      studyMaterials: cleanMaterials.length > 0 ? cleanMaterials : undefined,
      modules: cleanTasks.map((t) => t.title),
      programmeTasks: cleanTasks.map((t, index) => ({
        title: t.title,
        status:
          initialProgram?.programmeTasks?.[index]?.status ??
          (index === 0 ? "In Progress" : "Yet To Start"),
      })),
      tasks: cleanTasks,
    };

    setConfirmOpen(false);
    setSavedProgram(nextProgram);
  }

  return (
    <div className="ijp ijpm">
      <header className="ijp-header">
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">
            {isEdit ? "Edit Training Programme" : "Create Training Programme"}
          </h1>
          <p className="ijp-header__sub">
            Configure programme overview, learning outcomes, study materials, and practical tasks.
          </p>
        </div>
      </header>

      <form className="ijpm-form" onSubmit={handleSubmit} noValidate>
        <section className="ijpm-card">
          <div className="ijpm-card__head">
            <div>
              <h2 className="ijpm-card__title">Programme Overview</h2>
              <p className="ijpm-card__sub">
                Fields marked with <i>*</i> are shown on the training catalogue and details view.
              </p>
            </div>
          </div>

          <div className="ijpm-grid">
            <label className="ijp-field ijp-field--wide">
              <span className="ijp-label">
                Programme Title <i>*</i>
              </span>
              <input
                type="text"
                className={`ijp-input${errors.title ? " has-error" : ""}`}
                placeholder="e.g. REST API Automation with Postman"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <span className="ijp-error">{errors.title}</span>}
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Category <i>*</i>
              </span>
              <select
                className="ijp-input ijpm-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Level <i>*</i>
              </span>
              <select
                className="ijp-input ijpm-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Delivery Mode <i>*</i>
              </span>
              <select
                className="ijp-input ijpm-select"
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value)}
              >
                <option value="self-paced">Self-paced</option>
                <option value="instructor-led">Instructor-led</option>
              </select>
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Estimated Duration <i>*</i>
              </span>
              <input
                type="text"
                className={`ijp-input${errors.duration ? " has-error" : ""}`}
                placeholder="e.g. 4 hours"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  clearError("duration");
                }}
                aria-invalid={Boolean(errors.duration)}
              />
              {errors.duration && (
                <span className="ijp-error">{errors.duration}</span>
              )}
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Programme Structure Count <i>*</i>
              </span>
              <input
                type="number"
                min={1}
                className={`ijp-input${errors.itemCount ? " has-error" : ""}`}
                placeholder="e.g. 6"
                value={itemCount}
                onChange={(e) => {
                  setItemCount(e.target.value);
                  clearError("itemCount");
                }}
                aria-invalid={Boolean(errors.itemCount)}
              />
              {errors.itemCount && (
                <span className="ijp-error">{errors.itemCount}</span>
              )}
            </label>

            <label className="ijp-field">
              <span className="ijp-label">
                Structure Unit <i>*</i>
              </span>
              <select
                className="ijp-input ijpm-select"
                value={itemUnit}
                onChange={(e) => setItemUnit(e.target.value)}
              >
                {ITEM_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>

            <label className="ijp-field ijp-field--wide">
              <span className="ijp-label">
                About this programme <i>*</i>
              </span>
              <textarea
                className={`ijp-input ijp-textarea${errors.description ? " has-error" : ""}`}
                rows={4}
                placeholder="Describe what learners will practice and achieve in this programme."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearError("description");
                }}
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && (
                <span className="ijp-error">{errors.description}</span>
              )}
            </label>
          </div>
        </section>

        <section className="ijpm-card">
          <div className="ijpm-card__head">
            <div>
              <h2 className="ijpm-card__title">
                Learning Outcomes &amp; Study Materials
              </h2>
              <p className="ijpm-card__sub">
                Shown in the &ldquo;What you will learn&rdquo; and &ldquo;Study materials&rdquo; panels.
              </p>
            </div>
          </div>

          <div className="ijpt-stack">
            <div className="ijpt-group">
              <div className="ijpt-group__top">
                <span className="ijp-label">
                  What you will learn <i>*</i>
                </span>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--soft ijp-btn--sm ijpm-add-fields"
                  onClick={() => setOutcomes((prev) => [...prev, ""])}
                >
                  <PlusIcon width={14} height={14} /> Add Outcome
                </button>
              </div>
              {outcomes.map((outcome, index) => (
                <div key={index} className="ijpt-row">
                  <input
                    type="text"
                    className={`ijp-input${errors.outcomes ? " has-error" : ""}`}
                    placeholder={`Learning outcome ${index + 1}`}
                    value={outcome}
                    onChange={(e) => updateOutcome(index, e.target.value)}
                  />
                  {outcomes.length > 1 && (
                    <button
                      type="button"
                      className="ijpm-icon-btn"
                      onClick={() => removeOutcome(index)}
                      aria-label={`Remove outcome ${index + 1}`}
                    >
                      <CloseIcon width={14} height={14} />
                    </button>
                  )}
                </div>
              ))}
              {errors.outcomes && (
                <span className="ijp-error">{errors.outcomes}</span>
              )}
            </div>

            <div className="ijpt-group">
              <div className="ijpt-group__top">
                <span className="ijp-label">Study Materials (Optional)</span>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--soft ijp-btn--sm ijpm-add-fields"
                  onClick={() =>
                    setMaterials((prev) => [...prev, createEmptyMaterial()])
                  }
                >
                  <PlusIcon width={14} height={14} /> Add Material
                </button>
              </div>
              {materials.map((mat, index) => (
                <div key={mat.id} className="ijpt-material-row">
                  <select
                    className="ijp-input ijpm-select"
                    aria-label={`Material ${index + 1} type`}
                    value={mat.type}
                    onChange={(e) =>
                      updateMaterial(index, {
                        type: e.target.value,
                        action: e.target.value === "LINK" ? "Open" : "View",
                      })
                    }
                  >
                    {MATERIAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="ijp-input"
                    placeholder="Material title (e.g. API Testing Guide)"
                    value={mat.title}
                    onChange={(e) =>
                      updateMaterial(index, { title: e.target.value })
                    }
                  />
                  {materials.length > 1 && (
                    <button
                      type="button"
                      className="ijpm-icon-btn"
                      onClick={() =>
                        setMaterials((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                      aria-label={`Remove material ${index + 1}`}
                    >
                      <CloseIcon width={14} height={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ijpm-card">
          <div className="ijpm-card__head">
            <div>
              <h2 className="ijpm-card__title">Programme Tasks</h2>
              <p className="ijpm-card__sub">
                Tasks appear in the employee&apos;s task list and open inside the submission workflow.
              </p>
            </div>
            <button
              type="button"
              className="ijp-btn ijp-btn--soft ijp-btn--sm ijpm-add-fields"
              onClick={() => setTasks((prev) => [...prev, createEmptyTask()])}
            >
              <PlusIcon width={14} height={14} /> Add Task
            </button>
          </div>

          <div className="ijpt-stack">
            {tasks.map((task, index) => (
              <div key={task.id} className="ijpt-task-card">
                <div className="ijpt-task-card__head">
                  <strong>Task {String(index + 1).padStart(2, "0")}</strong>
                  {tasks.length > 1 && (
                    <button
                      type="button"
                      className="ijpm-icon-btn"
                      onClick={() =>
                        setTasks((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label={`Remove task ${index + 1}`}
                    >
                      <CloseIcon width={14} height={14} />
                    </button>
                  )}
                </div>

                <div className="ijpm-grid">
                  <label className="ijp-field">
                    <span className="ijp-label">
                      Task Title <i>*</i>
                    </span>
                    <input
                      type="text"
                      className={`ijp-input${errors[`task-${index}`] && !task.title.trim() ? " has-error" : ""}`}
                      placeholder="e.g. Validate Response Body"
                      value={task.title}
                      onChange={(e) =>
                        updateTask(index, { title: e.target.value })
                      }
                    />
                  </label>

                  <label className="ijp-field">
                    <span className="ijp-label">Task Topic / Skill Area</span>
                    <input
                      type="text"
                      className="ijp-input"
                      placeholder={`e.g. ${category}`}
                      value={task.category}
                      onChange={(e) =>
                        updateTask(index, { category: e.target.value })
                      }
                    />
                  </label>

                  <label className="ijp-field">
                    <span className="ijp-label">Task Level</span>
                    <select
                      className="ijp-input ijpm-select"
                      value={task.level}
                      onChange={(e) =>
                        updateTask(index, { level: e.target.value })
                      }
                    >
                      {LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="ijp-field ijp-field--wide">
                    <span className="ijp-label">
                      Task Instructions / Prompt <i>*</i>
                    </span>
                    <textarea
                      className={`ijp-input ijp-textarea${errors[`task-${index}`] && !task.description.trim() ? " has-error" : ""}`}
                      rows={3}
                      placeholder="Describe the task objective and what the employee should submit."
                      value={task.description}
                      onChange={(e) =>
                        updateTask(index, { description: e.target.value })
                      }
                    />
                  </label>

                  <label className="ijp-field ijp-field--wide">
                    <span className="ijp-label">
                      Expected Outcomes (one per line)
                    </span>
                    <textarea
                      className="ijp-input ijp-textarea"
                      rows={2}
                      placeholder="e.g. Validate the response body and expected data structure."
                      value={task.expectedOutcomesText}
                      onChange={(e) =>
                        updateTask(index, {
                          expectedOutcomesText: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                {errors[`task-${index}`] && (
                  <span className="ijp-error">{errors[`task-${index}`]}</span>
                )}
              </div>
            ))}
          </div>

          <div className="ijpm-card__foot">
            <div className="ijpm-card__actions">
              <button
                type="button"
                className="ijp-btn ijp-btn--soft ijpm-btn"
                onClick={onBack}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ijp-btn ijp-btn--primary ijpm-btn"
              >
                {isEdit ? "Save Changes" : "Publish Programme"}
              </button>
            </div>
          </div>
        </section>
      </form>

      {confirmOpen && (
        <ConfirmModal
          title={isEdit ? "Save programme changes?" : "Publish training programme?"}
          message={
            isEdit
              ? `Changes to “${title.trim()}” will be saved in the Intern Training catalogue.`
              : `“${title.trim()}” will be published to the Intern Training catalogue.`
          }
          confirmLabel={isEdit ? "Save Changes" : "Publish"}
          confirmTone="primary"
          onConfirm={confirmPublish}
          onClose={() => setConfirmOpen(false)}
        />
      )}

      {savedProgram && (
        <RequestSubmissionModal
          title={
            isEdit
              ? "Training Programme Updated"
              : "Training Programme Published"
          }
          description={
            isEdit
              ? `“${savedProgram.title}” changes have been saved successfully.`
              : `“${savedProgram.title}” has been published to the Intern Training catalogue.`
          }
          statusLabel={isEdit ? "Updated" : "Published"}
          onConfirm={() => onCreated(savedProgram)}
        />
      )}
    </div>
  );
}
