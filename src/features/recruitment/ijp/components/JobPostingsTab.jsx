import ListCard from './ListCard';
import { EditIcon, TrashIcon } from './icons';
import '@/features/hrManager/recruitment/ijp/manage.css';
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

export default function JobPostingsTab({ list, onView, onApply, manage }) {
  return (
    <ListCard
      title="Available Open Job Postings"
      subtitle={`${list.pageSize} job postings per page · Browse available job postings for internal candidates.`}
      list={list}
      columns={POSTING_COLUMNS}
      actionsWidth={manage ? 120 : 220}
      countLabel="job postings"
      emptyTitle="No open job postings"
      emptyMessage="There are no internal job postings available right now. Please check back later."
      onRowClick={manage ? undefined : onView}
      renderActions={(row) =>
        manage ? (
          <span className="ijpm-row-actions">
            <button type="button" className="ijpm-row-btn" aria-label={`Edit ${row.title}`} title="Edit" onClick={() => manage.onEdit(row)}>
              <EditIcon width={16} height={16} />
            </button>
            <button type="button" className="ijpm-row-btn ijpm-row-btn--danger" aria-label={`Delete ${row.title}`} title="Delete" onClick={() => manage.onDelete(row)}>
              <TrashIcon width={16} height={16} />
            </button>
          </span>
        ) : (
          <>
            <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--sm" onClick={() => onView(row)}>View Details</button>
            <button type="button" className="ijp-btn ijp-btn--primary ijp-btn--sm" onClick={() => onApply(row)} disabled={row.hasApplied} title={row.hasApplied ? 'You have already applied for this role' : undefined}>
              {row.hasApplied ? 'Applied' : 'Apply'}
            </button>
          </>
        )
      }
    />
  );
}

export function useJobPostingsList() {
  return usePagedList(fetchJobPostings, { pageSize: 10 });
}
