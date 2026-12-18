import { useState } from 'react';
import ListCard from '@/features/recruitment/ijp/components/ListCard';
import usePagedList from '@/features/recruitment/ijp/hooks/usePagedList';
import { fetchApplicationFilterOptions, fetchApplicationsForReview } from '@/features/hrExecutive/recruitment/ijp/ijpHrApi';
import { formatDate } from '@/features/recruitment/ijp/utils/formatters';
import RowActionMenu from './RowActionMenu';
import StatusPill from './StatusPill';
import HrApplicationDetailsModal from './HrApplicationDetailsModal';
import { decideApplication } from '@/features/hrManager/recruitment/ijp/ijpManageApi';
import { getErrorMessage } from '@/features/recruitment/ijp/services/ijpApi';
import '@/features/hrExecutive/recruitment/hr.css';
import '@/features/hrManager/recruitment/ijp/manage.css';

const COLUMNS = [
  {
    key: 'employeeName',
    label: 'Employee',
    sortable: true,
    render: (r) => (
      <span className="hr-cell-employee">
        <strong>{r.employeeName}</strong>
        <small>{r.employeeId}</small>
      </span>
    ),
  },
  { key: 'title', label: 'Job Title', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'workEmail', label: 'Work Mail ID', sortable: true },
  { key: 'submittedAt', label: 'Applied On', sortable: true, render: (r) => formatDate(r.submittedAt) },
  { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusPill status={r.status} /> },
];

/** HR Manager view (design 68): experience + location instead of the work mail column. */
const MANAGER_COLUMNS = [
  ...COLUMNS.slice(0, 3),
  { key: 'experience', label: 'Experience', sortable: true },
  { key: 'location', label: 'Location', sortable: true },
  ...COLUMNS.slice(4),
];

/** HR Executive (read-only) and HR Manager (`canDecide`: Approve / Reject) – review applications received for internal job postings (designs 68 / 68-1). */
export default function ApplicationManagementTab({ canDecide = false }) {
  // The list lives here (not in the page) so employees never trigger this fetch.
  const list = usePagedList(fetchApplicationsForReview, { pageSize: 10 });
  const [viewing, setViewing] = useState(null);
  const [actionError, setActionError] = useState('');

  async function decide(row, status) {
    setActionError('');
    try {
      await decideApplication(row.id, status);
      list.reload();
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  }
  return (
    <>
      {actionError && <p className="ijp-error" role="alert" style={{ marginBottom: 12 }}>{actionError}</p>}
      <ListCard
        title="Available Open Job Postings"
        subtitle={`${list.pageSize} job applications per page · Track Submitted Applications.`}
        list={list}
        columns={canDecide ? MANAGER_COLUMNS : COLUMNS}
        onRowClick={setViewing}
        tableClassName="hr-table"
        actionsWidth={90}
        countLabel="Job postings"
        searchPlaceholder="Search by Job title or role"
        fetchOptions={fetchApplicationFilterOptions}
        optionsKey="application-management-filter-options"
        emptyTitle="No applications received yet"
        emptyMessage="Applications submitted by employees will appear here for review."
        renderActions={(row) => (
          <RowActionMenu
            label={`Actions for ${row.employeeName}'s application`}
            items={[
              { key: 'view', label: 'View Details', onSelect: () => setViewing(row) },
              ...(canDecide ? [
                { key: 'approve', label: 'Approve', tone: 'success', disabled: row.status !== 'Pending', onSelect: () => decide(row, 'Approved') },
                { key: 'reject', label: 'Reject', tone: 'danger', disabled: row.status !== 'Pending', onSelect: () => decide(row, 'Rejected') },
              ] : []),
            ]}
          />
        )}
      />
      {viewing && <HrApplicationDetailsModal
          application={viewing}
          onClose={() => setViewing(null)}
          onDecide={canDecide ? async (status) => { const ok = await decide(viewing, status); if (ok) setViewing(null); return ok; } : undefined}
        />}
    </>
  );
}
