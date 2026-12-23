import { useEffect, useMemo, useRef, useState } from "react";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  ArrowLeftIcon,
  CloseIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
} from "../../ijp/components/icons";
import ConfirmModal from "@/features/hrManager/recruitment/ijp/ConfirmModal";
import CreateProgramPage from "@/features/hrManager/recruitment/training/CreateProgramPage";
import "@/features/hrManager/recruitment/ijp/manage.css";
import TrainingCompletionModal from "../components/TrainingCompletionModal";
import TrainingDetailsModal from "../components/TrainingDetailsModal";
import TrainingFeedbackModal from "../components/TrainingFeedbackModal";
import TrainingTaskModal from "../components/TrainingTaskModal";
import Pagination from "../../ijp/components/Pagination";
import {
  getTeamTrainingTasksForProgram,
  MOCK_TRAINING_PROGRAMS,
} from "../services/mockTrainingData";
import "../../ijp/styles/ijp.css";
import "../styles/training.css";

const PROGRAMS_PER_PAGE = 10;
const INITIAL_COMPLETED_TASKS = { "api-testing": 2 };
const INITIAL_TASK_SUBMISSIONS = {
  "api-testing": {
    0: {
      response: MOCK_TRAINING_PROGRAMS[0].tasks[0].sampleResponse,
      supportingDocument:
        MOCK_TRAINING_PROGRAMS[0].tasks[0].sampleSupportingDocument ?? "",
    },
    1: {
      response: MOCK_TRAINING_PROGRAMS[0].tasks[1].sampleResponse,
      supportingDocument:
        MOCK_TRAINING_PROGRAMS[0].tasks[1].sampleSupportingDocument,
    },
  },
};

const TEAM_TASKS_PER_PAGE = 10;
const EMPTY_TEAM_FILTERS = { startDate: "", endDate: "", status: "" };

export default function TrainingPage({ onBack, onViewTeam, canPublish = false, readOnly = false }) {
  const user = useCurrentUser();
  const isTeamLead = user.demoRole === "team-lead";
  const [programs, setPrograms] = useState(MOCK_TRAINING_PROGRAMS);
  const [programForm, setProgramForm] = useState(null); // null | { mode: 'create' } | { mode: 'edit', program }
  const [removal, setRemoval] = useState(null); // null | { program }
  const [dialog, setDialog] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedTeamProgram, setSelectedTeamProgram] = useState(null);
  const [teamTasksByProgram, setTeamTasksByProgram] = useState({});
  const [teamSearch, setTeamSearch] = useState("");
  const [teamFilters, setTeamFilters] = useState(EMPTY_TEAM_FILTERS);
  const [teamDraftFilters, setTeamDraftFilters] = useState(EMPTY_TEAM_FILTERS);
  const [teamFilterOpen, setTeamFilterOpen] = useState(false);
  const [teamSort, setTeamSort] = useState({ key: "", direction: null });
  const [teamPage, setTeamPage] = useState(1);
  const teamFilterRef = useRef(null);
  const [completedTasks, setCompletedTasks] = useState(
    INITIAL_COMPLETED_TASKS,
  );
  const [taskSubmissions, setTaskSubmissions] = useState(
    INITIAL_TASK_SUBMISSIONS,
  );
  const [taskIndex, setTaskIndex] = useState(0);

  useEffect(() => {
    setTeamFilterOpen(false);
  }, [selectedTeamProgram?.id, isTeamLead]);

  useEffect(() => {
    if (!teamFilterOpen) return undefined;
    function handleOutsideClick(event) {
      if (teamFilterRef.current && !teamFilterRef.current.contains(event.target)) {
        setTeamFilterOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === "Escape") setTeamFilterOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [teamFilterOpen]);

  const rawTeamTasks = useMemo(() => {
    if (!selectedTeamProgram) return [];
    return (
      teamTasksByProgram[selectedTeamProgram.id] ??
      getTeamTrainingTasksForProgram(selectedTeamProgram)
    );
  }, [selectedTeamProgram, teamTasksByProgram]);

  const filteredTeamTasks = useMemo(() => {
    const query = teamSearch.trim().toLowerCase();
    return rawTeamTasks.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.employeeName} ${item.employeeId} ${item.taskTitle}`
          .toLowerCase()
          .includes(query);
      const matchesStart =
        !teamFilters.startDate || item.submittedOn >= teamFilters.startDate;
      const matchesEnd =
        !teamFilters.endDate || item.submittedOn <= teamFilters.endDate;
      const matchesStatus =
        !teamFilters.status || item.feedbackStatus === teamFilters.status;
      return matchesSearch && matchesStart && matchesEnd && matchesStatus;
    });
  }, [rawTeamTasks, teamFilters, teamSearch]);

  const sortedTeamTasks = useMemo(() => {
    if (!teamSort.key || !teamSort.direction) return filteredTeamTasks;
    const dir = teamSort.direction === "ascending" ? 1 : -1;
    return [...filteredTeamTasks].sort(
      (a, b) =>
        String(a[teamSort.key] ?? "").localeCompare(String(b[teamSort.key] ?? "")) *
        dir,
    );
  }, [filteredTeamTasks, teamSort]);

  const teamTotalPages = Math.max(
    1,
    Math.ceil(sortedTeamTasks.length / TEAM_TASKS_PER_PAGE),
  );
  const safeTeamPage = Math.min(teamPage, teamTotalPages);
  const visibleTeamTasks = sortedTeamTasks.slice(
    (safeTeamPage - 1) * TEAM_TASKS_PER_PAGE,
    safeTeamPage * TEAM_TASKS_PER_PAGE,
  );

  function toggleTeamSort(key) {
    setTeamPage(1);
    setTeamSort((current) =>
      current.key !== key
        ? { key, direction: "ascending" }
        : current.direction === "ascending"
          ? { key, direction: "descending" }
          : { key: "", direction: null },
    );
  }

  function openTeamProgram(program) {
    setSelectedTeamProgram(program);
    setTeamSearch("");
    setTeamFilters(EMPTY_TEAM_FILTERS);
    setTeamDraftFilters(EMPTY_TEAM_FILTERS);
    setTeamFilterOpen(false);
    setTeamSort({ key: "", direction: null });
    setTeamPage(1);
  }

  function submitTeamFeedback(teamTask, { score, message }) {
    const programId = teamTask.programId;
    const baseList =
      teamTasksByProgram[programId] ??
      getTeamTrainingTasksForProgram(selectedTeamProgram);
    const updatedItem = {
      ...teamTask,
      feedbackStatus: "Reviewed",
      feedback: {
        employeeName: teamTask.employeeName,
        employeeId: teamTask.employeeId,
        status: "Reviewed",
        reviewer: `${user.name} - ${user.id}`,
        submittedOn: teamTask.submittedOn,
        score,
        scoreOutOf: 5,
        scorePercent: Math.round((score / 5) * 100),
        title: `Detailed Feedback - ${teamTask.taskTitle}`,
        message,
      },
    };
    setTeamTasksByProgram((current) => ({
      ...current,
      [programId]: baseList.map((item) =>
        item.id === teamTask.id ? updatedItem : item,
      ),
    }));
    setDialog({
      type: "team-complete",
      program: selectedTeamProgram,
      teamTask: updatedItem,
    });
  }
  const totalPages = Math.max(
    1,
    Math.ceil(programs.length / PROGRAMS_PER_PAGE),
  );
  const visiblePrograms = programs.slice(
    (page - 1) * PROGRAMS_PER_PAGE,
    page * PROGRAMS_PER_PAGE,
  );

  function startTask(program, index) {
    if (index > (completedTasks[program.id] ?? 0)) return;
    setTaskIndex(index);
    setDialog({ type: "task", program });
  }

  function viewTaskSubmission(program, index) {
    if (index >= (completedTasks[program.id] ?? 0)) return;
    const task = program.tasks[index];
    const submission = taskSubmissions[program.id]?.[index] ?? {
      response: task.sampleResponse ?? "",
      supportingDocument: task.sampleSupportingDocument ?? "",
    };
    setTaskIndex(index);
    setDialog({ type: "task", program, submission });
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
    setDialog({ type: "feedback", program, task });
  }

  function submitAnswer(event, responseSubmission) {
    event.preventDefault();
    if (!responseSubmission?.response.trim()) return;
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
    setDialog((current) => ({ ...current, submission }));
  }

  if (isTeamLead && selectedTeamProgram) {
    const activeTeamFilterCount = Object.values(teamFilters).filter(Boolean).length;
    return (
      <div className="ijp training-page training-team-page">
        <header className="ijp-header">
          <button
            type="button"
            className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
            onClick={() => setSelectedTeamProgram(null)}
            aria-label="Back to training programmes"
          >
            <ArrowLeftIcon />
          </button>
          <div>
            <h1 className="ijp-header__title">
              Team Training - {selectedTeamProgram.title}
            </h1>
            <p className="ijp-header__sub">
              Track your team&apos;s training tasks and feedback submissions.
            </p>
          </div>
        </header>

        <section
          className="ijp-card training-team-panel"
          aria-labelledby="training-team-title"
        >
          <div className="ijp-card__head">
            <div>
              <h2 id="training-team-title" className="ijp-card__title">
                Employee Training
              </h2>
              <p className="ijp-card__sub">
                10 Employee task status per page · Training tasks and feedback
                status of your team members.
              </p>
            </div>
            <div className="ijp-toolbar">
              <label className="ijp-search training-team-search">
                <SearchIcon />
                <input
                  value={teamSearch}
                  onChange={(event) => {
                    setTeamSearch(event.target.value);
                    setTeamPage(1);
                  }}
                  placeholder="Search by Name, Employee ID, Task"
                  aria-label="Search employee training tasks"
                />
              </label>
              <div className="ijp-filter-wrap" ref={teamFilterRef}>
                <button
                  type="button"
                  className="ijp-filter-btn"
                  aria-label="Filter team training"
                  aria-expanded={teamFilterOpen}
                  onClick={() => {
                    if (!teamFilterOpen) setTeamDraftFilters(teamFilters);
                    setTeamFilterOpen((open) => !open);
                  }}
                >
                  <FilterIcon />
                  {activeTeamFilterCount > 0 && (
                    <span className="ijp-filter-btn__dot">
                      {activeTeamFilterCount}
                    </span>
                  )}
                </button>
                {teamFilterOpen && (
                  <div
                    className="ijp-filter"
                    role="dialog"
                    aria-label="Filter employee training"
                  >
                    <div className="ijp-filter__head">
                      <h3>Filter</h3>
                      <button
                        type="button"
                        className="ijp-icon-btn"
                        aria-label="Close filter"
                        onClick={() => setTeamFilterOpen(false)}
                      >
                        <CloseIcon />
                      </button>
                    </div>
                    <div className="ijp-filter__grid">
                      <label className="ijp-field">
                        <span className="ijp-label">Start Date</span>
                        <DateFilterInput
                          ariaLabel="Start Date"
                          value={teamDraftFilters.startDate}
                          max={teamDraftFilters.endDate || undefined}
                          onChange={(value) =>
                            setTeamDraftFilters((cur) => ({
                              ...cur,
                              startDate: value,
                            }))
                          }
                        />
                      </label>
                      <label className="ijp-field">
                        <span className="ijp-label">End Date</span>
                        <DateFilterInput
                          ariaLabel="End Date"
                          value={teamDraftFilters.endDate}
                          min={teamDraftFilters.startDate || undefined}
                          onChange={(value) =>
                            setTeamDraftFilters((cur) => ({
                              ...cur,
                              endDate: value,
                            }))
                          }
                        />
                      </label>
                      <label className="ijp-field">
                        <span className="ijp-label">Feedback Status</span>
                        <select
                          className="ijp-input"
                          value={teamDraftFilters.status}
                          onChange={(event) =>
                            setTeamDraftFilters((cur) => ({
                              ...cur,
                              status: event.target.value,
                            }))
                          }
                        >
                          <option value="">Select</option>
                          <option value="Pending">Pending</option>
                          <option value="Submitted">Submitted</option>
                          <option value="Reviewed">Reviewed</option>
                        </select>
                      </label>
                    </div>
                    <div className="ijp-filter__actions">
                      <button
                        type="button"
                        className="ijp-btn ijp-btn--outline"
                        onClick={() => {
                          setTeamDraftFilters(EMPTY_TEAM_FILTERS);
                          setTeamFilters(EMPTY_TEAM_FILTERS);
                          setTeamPage(1);
                          setTeamFilterOpen(false);
                        }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        className="ijp-btn ijp-btn--primary"
                        onClick={() => {
                          setTeamFilters(teamDraftFilters);
                          setTeamPage(1);
                          setTeamFilterOpen(false);
                        }}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="ijp-table-wrap">
            <table className="ijp-table training-team-table">
              <thead>
                <tr>
                  <SortableTableHeader
                    label="Employee Name"
                    direction={
                      teamSort.key === "employeeName"
                        ? teamSort.direction
                        : null
                    }
                    onSort={() => toggleTeamSort("employeeName")}
                  />
                  <SortableTableHeader
                    label="Employee ID"
                    direction={
                      teamSort.key === "employeeId" ? teamSort.direction : null
                    }
                    onSort={() => toggleTeamSort("employeeId")}
                  />
                  <SortableTableHeader
                    label="Task"
                    direction={
                      teamSort.key === "taskTitle" ? teamSort.direction : null
                    }
                    onSort={() => toggleTeamSort("taskTitle")}
                  />
                  <SortableTableHeader
                    label="Feedback Status"
                    direction={
                      teamSort.key === "feedbackStatus"
                        ? teamSort.direction
                        : null
                    }
                    onSort={() => toggleTeamSort("feedbackStatus")}
                  />
                  <th className="ijp-th-action">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleTeamTasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="ijp-td-state">
                      <div className="ijp-state">
                        <strong className="ijp-state__title">
                          No training tasks found
                        </strong>
                        <p className="ijp-state__msg">
                          Try adjusting your search or filter criteria.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleTeamTasks.map((item) => (
                    <tr key={item.id}>
                      <td className="ijp-cell-strong">{item.employeeName}</td>
                      <td>{item.employeeId}</td>
                      <td>{item.taskTitle}</td>
                      <td>
                        <span
                          className={`training-status-pill training-status-pill--${item.feedbackStatus.toLowerCase()}`}
                        >
                          {item.feedbackStatus}
                        </span>
                      </td>
                      <td className="ijp-td-action">
                        <div className="ijp-actions">
                          <button
                            type="button"
                            className="ijp-btn ijp-btn--soft ijp-btn--sm"
                            onClick={() =>
                              setDialog({
                                type: "team-task",
                                program: selectedTeamProgram,
                                teamTask: item,
                              })
                            }
                          >
                            View Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={safeTeamPage}
            totalPages={teamTotalPages}
            total={sortedTeamTasks.length}
            pageSize={TEAM_TASKS_PER_PAGE}
            label="employee tasks"
            onChange={setTeamPage}
          />
        </section>

        {dialog?.type === "team-task" && (
          <TrainingTaskModal
            key={dialog.teamTask.id}
            program={dialog.program}
            taskIndex={dialog.teamTask.taskIndex}
            taskTotal={dialog.teamTask.taskTotal}
            submission={dialog.teamTask.submission}
            modalTitle={`${dialog.program.title} - ${dialog.teamTask.employeeName} · Feedback`}
            teamView
            onOpenFeedback={() =>
              setDialog({
                type: "team-feedback",
                program: dialog.program,
                teamTask: dialog.teamTask,
              })
            }
            onClose={() => setDialog(null)}
            onBack={() => setDialog(null)}
          />
        )}
        {dialog?.type === "team-feedback" && (
          <TrainingFeedbackModal
            program={dialog.program}
            task={dialog.teamTask.task}
            teamTask={dialog.teamTask}
            modalTitle={`${dialog.program.title} - ${dialog.teamTask.employeeName} · Feedback`}
            onSubmitFeedback={(payload) =>
              submitTeamFeedback(dialog.teamTask, payload)
            }
            onClose={() => setDialog(null)}
          />
        )}
        {dialog?.type === "team-complete" && (
          <TrainingCompletionModal
            title="Feedback Submitted!"
            message="Your feedback have been successfully submitted."
            onClose={() => setDialog(null)}
          />
        )}
      </div>
    );
  }

  if (canPublish && programForm) {
    return (
      <CreateProgramPage
        mode={programForm.mode}
        initialProgram={programForm.program ?? null}
        onBack={() => setProgramForm(null)}
        onCreated={(savedProgram) => {
          if (programForm.mode === "edit") {
            const idx = MOCK_TRAINING_PROGRAMS.findIndex(
              (item) => item.id === savedProgram.id,
            );
            if (idx >= 0) MOCK_TRAINING_PROGRAMS[idx] = savedProgram;
            setPrograms((prev) =>
              prev.map((item) =>
                item.id === savedProgram.id ? savedProgram : item,
              ),
            );
          } else {
            MOCK_TRAINING_PROGRAMS.unshift(savedProgram);
            setPrograms((prev) => [savedProgram, ...prev]);
            setPage(1);
          }
          setProgramForm(null);
        }}
      />
    );
  }

  function confirmDeleteProgram() {
    if (!removal?.program) return;
    const targetId = removal.program.id;
    const idx = MOCK_TRAINING_PROGRAMS.findIndex((item) => item.id === targetId);
    if (idx >= 0) MOCK_TRAINING_PROGRAMS.splice(idx, 1);
    setPrograms((prev) => prev.filter((item) => item.id !== targetId));
    setRemoval(null);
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
        {canPublish && (
          <button
            type="button"
            className="ijp-btn ijp-btn--primary ijpm-create-btn"
            onClick={() => setProgramForm({ mode: "create" })}
          >
            <PlusIcon width={18} height={18} /> Create Program
          </button>
        )}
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
            const openProgramDetails = () =>
              canPublish
                ? setDialog({ type: "details", program })
                : onViewTeam
                  ? onViewTeam(program)
                  : isTeamLead
                    ? openTeamProgram(program)
                    : setDialog({ type: "details", program });
            const cardActivation = rowActivationProps(
              openProgramDetails,
              `View details for ${program.title}`,
            );
            return (
              <article
                {...cardActivation}
                className={`training-program training-program--${index % 4} ${cardActivation.className}`}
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
                    onClick={openProgramDetails}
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
          total={programs.length}
          pageSize={PROGRAMS_PER_PAGE}
          label="programmes"
          onChange={setPage}
        />
      </section>

      {dialog?.type === "details" && (
        <TrainingDetailsModal
          program={dialog.program}
          completed={completedTasks[dialog.program.id] ?? 0}
          hideProgress={canPublish || readOnly}
          headerActions={
            canPublish && (
              <>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--sm ijp-modal__head-btn--danger"
                  onClick={() => {
                    const program = dialog.program;
                    setDialog(null);
                    setRemoval({ program });
                  }}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--sm ijp-btn--soft"
                  onClick={() => {
                    const program = dialog.program;
                    setDialog(null);
                    setProgramForm({ mode: "edit", program });
                  }}
                >
                  Edit
                </button>
              </>
            )
          }
          primaryLabel={canPublish && onViewTeam ? "Team Status" : undefined}
          onClose={() => setDialog(null)}
          onStart={() => {
            if (canPublish && onViewTeam) {
              const program = dialog.program;
              setDialog(null);
              onViewTeam(program);
              return;
            }
            startProgram(dialog.program);
          }}
          onStartTask={(index) => startTask(dialog.program, index)}
          onViewSubmission={(index) => viewTaskSubmission(dialog.program, index)}
          onViewFeedback={(index) => viewTaskFeedback(dialog.program, index)}
        />
      )}
      {removal && (
        <ConfirmModal
          title="Delete training programme?"
          message={`“${removal.program.title}” will be removed from the Intern Training catalogue. This cannot be undone.`}
          onConfirm={confirmDeleteProgram}
          onClose={() => setRemoval(null)}
        />
      )}
      {dialog?.type === "task" && (
        <TrainingTaskModal
          key={`${dialog.program.id}-${taskIndex}`}
          program={dialog.program}
          taskIndex={taskIndex}
          submission={dialog.submission}
          onSubmit={submitAnswer}
          onSaveSubmission={saveTaskSubmission}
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
