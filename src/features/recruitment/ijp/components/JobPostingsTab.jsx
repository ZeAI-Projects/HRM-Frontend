import ListCard from './ListCard';
import usePagedList from '../hooks/usePagedList';
import { fetchJobPostings } from '../services/ijpApi';
import { formatDate, formatExperience } from '../utils/formatters';

export const POSTING_COLUMNS = [
  { key: 'title', label: 'Job Title', sortable: true, className: 'ijp-cell-strong' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'experience', label: 'Experience', sortable: true, render: (r) => formatExperience(r.experience) },
  { key: 'location', label: 'Location', sortable: true },
  { key: 'expiresAt', label: 'Expires At', sortable: true, render: (r) => formatDate(r.expiresAt) },
];

export default function JobPostingsTab({ list, onView, onApply }) {
  return (
    <ListCard
      title="Available Open Job Postings"
      subtitle={`${list.pageSize} job postings per page · Browse available job postings for internal candidates.`}
      list={list}
      columns={POSTING_COLUMNS}
      actionsWidth={220}
      countLabel="job postings"
      emptyTitle="No open job postings"
      emptyMessage="There are no internal job postings available right now. Please check back later."
      onRowClick={onView}
      renderActions={(row) => (
        <>
          <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--sm" onClick={() => onView(row)}>View Details</button>
          {onApply && (
            <button type="button" className="ijp-btn ijp-btn--primary ijp-btn--sm" onClick={() => onApply(row)} disabled={row.hasApplied} title={row.hasApplied ? 'You have already applied for this role' : undefined}>
              {row.hasApplied ? 'Applied' : 'Apply'}
            </button>
          )}
        </>
      )}
    />
  );
}

export function useJobPostingsList() {
  return usePagedList(fetchJobPostings, { pageSize: 10 });
}
