import { useMemo, useState } from "react";
import ListCard from "@/features/recruitment/ijp/components/ListCard";
import { ArrowLeftIcon } from "@/features/recruitment/ijp/components/icons";
import StatusPill from "@/features/hrExecutive/recruitment/ijp/StatusPill";
import usePagedList from "@/features/recruitment/ijp/hooks/usePagedList";
import TeamTrainingFeedbackModal from "@/features/hrExecutive/recruitment/training/TeamTrainingFeedbackModal";
import TeamTrainingFilterPopover from "@/features/hrExecutive/recruitment/training/TeamTrainingFilterPopover";
import {
  buildTeamTrainingRows,
  createTeamTrainingFetcher,
} from "@/features/hrExecutive/recruitment/training/mockTeamTrainingData";
import { MOCK_TRAINING_PROGRAMS } from "@/features/recruitment/training/services/mockTrainingData";
import "@/features/hrExecutive/recruitment/hr.css";
import "@/features/recruitment/training/styles/training.css";

const noFilterOptions = async () => ({});

/**
 * HR Executive only – task and feedback status of every employee for one programme
 * (designs 79-9 / 79-10 / 79-11). Reached from "View More" on the Training page.
 * Props: programId; onBack().
 */
export default function TeamTrainingStatusPage({ programId, onBack }) {
  const program = MOCK_TRAINING_PROGRAMS.find((item) => item.id === programId);

  if (!program) {
    return (
      <div className="ijp">
        <header className="ijp-header">
          <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg" onClick={onBack} aria-label="Go back">
            <ArrowLeftIcon />
          </button>
          <div>
            <h1 className="ijp-header__title">Team Training</h1>
            <p className="ijp-header__sub">We could not find that training programme.</p>
          </div>
        </header>
      </div>
    );
  }

  return <TeamTrainingStatusView key={program.id} program={program} onBack={onBack} />;
}

function TeamTrainingStatusView({ program, onBack }) {
  const rows = useMemo(() => buildTeamTrainingRows(program), [program]);
  const fetcher = useMemo(() => createTeamTrainingFetcher(rows), [rows]);
  const list = usePagedList(fetcher, { pageSize: 10 });
  const [viewing, setViewing] = useState(null);

  const columns = [
    { key: "employeeName", label: "Employee Name", sortable: true, className: "ijp-cell-strong" },
    { key: "employeeId", label: "Employee ID", sortable: true },
    { key: "task", label: "Task", sortable: true },
    { key: "reportsTo", label: "Reports To", sortable: true },
    { key: "status", label: "Feedback Status", sortable: true, render: (r) => <StatusPill status={r.status} /> },
  ];

  return (
    <div className="ijp">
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
          <h1 className="ijp-header__title">Team Training - {program.title}</h1>
          <p className="ijp-header__sub">Track your team&rsquo;s training tasks and feedback submissions.</p>
        </div>
      </header>

      <div style={{ marginTop: 36 }}>
        <ListCard
          title="Employee Training"
          subtitle={`${list.pageSize} Employee task status per page · Training tasks and feedback status of your team members.`}
          list={list}
          columns={columns}
          tableClassName="hr-table"
          actionsWidth={160}
          onRowClick={setViewing}
          countLabel="employee tasks"
          searchPlaceholder="Search by Name, Employee ID, Task"
          fetchOptions={noFilterOptions}
          optionsKey="team-training-filter-options"
          FilterComponent={TeamTrainingFilterPopover}
          emptyTitle="No employee tasks yet"
          emptyMessage="Task and feedback status for your team members will appear here."
          renderActions={(row) => (
            <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--sm" onClick={() => setViewing(row)}>
              View Details
            </button>
          )}
        />
      </div>

      {viewing && <TeamTrainingFeedbackModal program={program} row={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
