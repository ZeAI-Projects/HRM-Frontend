import { useState } from 'react';
import ListCard from '../ListCard';
import usePagedList from '../../hooks/usePagedList';
import { fetchApplicationFilterOptions, fetchApplicationsForReview } from '../../services/ijpHrApi';
import { formatDate } from '../../utils/formatters';
import RowActionMenu from './RowActionMenu';
import StatusPill from './StatusPill';
import HrApplicationDetailsModal from './HrApplicationDetailsModal';
import '../../styles/hr.css';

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

/** HR Executive only – review applications received for internal job postings (designs 68 / 68-1). */
export default function ApplicationManagementTab() {
  // The list lives here (not in the page) so employees never trigger this fetch.
  const list = usePagedList(fetchApplicationsForReview, { pageSize: 10 });
  const [viewing, setViewing] = useState(null);
  return (
    <>
      <ListCard
        title="Available Open Job Postings"
        subtitle={`${list.pageSize} job applications per page · Track Submitted Applications.`}
        list={list}
        columns={COLUMNS}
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
            ]}
          />
        )}
      />
      {viewing && <HrApplicationDetailsModal application={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
