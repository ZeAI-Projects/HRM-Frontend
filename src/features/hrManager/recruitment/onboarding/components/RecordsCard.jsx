import { useState } from 'react';
import useAsync from '@/features/recruitment/ijp/hooks/useAsync';
import Pagination from '@/features/recruitment/ijp/components/Pagination';
import { EmptyState, ErrorState, LoadingRows } from '@/features/recruitment/ijp/components/StateViews';
import { FilterIcon, PlusIcon, SearchIcon, SortIcon } from '@/features/recruitment/ijp/components/icons';
import RecordFilterPopover from './RecordFilterPopover';

const UploadTrayIcon = (p) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 15V4M7 9l5-5 5 5" /><path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4" />
  </svg>
);
const ExportTrayIcon = (p) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 4v11M7 10l5 5 5-5" /><path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4" />
  </svg>
);

/**
 * Card shared by the Onboarding and Probation tabs: Add / Upload / Export, title, search, filter,
 * table, states and pagination.
 * `columns`: [{ key, label, sortable?, render?, className? }]
 */
export default function RecordsCard({
  title, subtitle, list, columns, countLabel, searchPlaceholder,
  emptyTitle, emptyMessage, fetchOptions, optionsKey, showDateFilter = false,
  capsHeader = false, onAdd, onUpload, onExport, exporting = false,
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [optionsWanted, setOptionsWanted] = useState(false); // filter options load on first open
  const opts = useAsync(fetchOptions, optionsKey, optionsWanted);
  const activeFilters = Object.values(list.filters).filter(Boolean).length;

  return (
    <section className="ijp-card onb-card">
      <div className="onb-actions">
        <button type="button" className="ijp-btn ijp-btn--primary onb-add" onClick={onAdd}>
          <PlusIcon width={16} height={16} /> Add
        </button>
        <button type="button" className="onb-tool" onClick={onUpload}><UploadTrayIcon /> Upload</button>
        <button type="button" className="onb-tool" onClick={onExport} disabled={exporting}>
          <ExportTrayIcon /> {exporting ? 'Exporting…' : 'Export'}
        </button>
      </div>

      <div className="ijp-card__head onb-head">
        <div>
          <h2 className="ijp-card__title">{title}</h2>
          <p className="ijp-card__sub">{subtitle}</p>
        </div>
        <div className="ijp-toolbar">
          <label className="ijp-search">
            <SearchIcon />
            <input type="search" placeholder={searchPlaceholder} value={list.searchInput} onChange={(e) => list.setSearchInput(e.target.value)} aria-label={searchPlaceholder} />
          </label>
          <div className="ijp-filter-wrap">
            <button type="button" data-ijp-filter-toggle className={`ijp-filter-btn${activeFilters ? ' has-active' : ''}`} onClick={() => { setOptionsWanted(true); setFilterOpen((o) => !o); }} aria-label="Filter" aria-expanded={filterOpen}>
              <FilterIcon width={24} height={24} />
              {activeFilters > 0 && <span className="ijp-filter-btn__dot">{activeFilters}</span>}
            </button>
            {filterOpen && (
              <RecordFilterPopover
                showDates={showDateFilter}
                filters={list.filters}
                options={opts.data || { roles: [], statuses: [] }}
                optionsLoading={opts.loading}
                onApply={list.applyFilters}
                onClear={list.clearFilters}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>
      </div>

      <div className="ijp-table-wrap">
        <table className={`ijp-table onb-table${capsHeader ? ' onb-table--caps' : ''}`}>
          <thead>
            <tr>
              {columns.map((c) => {
                const active = list.sort.sortBy === c.key;
                return (
                  <th key={c.key} className={c.className} aria-sort={active ? (list.sort.sortOrder === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable ? (
                      <button type="button" className="ijp-th-btn" onClick={() => list.toggleSort(c.key)}>
                        {c.label}<SortIcon dir={active ? list.sort.sortOrder : undefined} />
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <LoadingRows cols={columns.length} />
            ) : list.error || list.items.length === 0 ? (
              <tr><td colSpan={columns.length} className="ijp-td-state">
                {list.error ? (
                  <ErrorState message={list.error} onRetry={list.reload} />
                ) : (
                  <EmptyState
                    title={list.hasActiveQuery ? 'No results match your search or filters' : emptyTitle}
                    message={list.hasActiveQuery ? 'Try a different keyword or clear the filters.' : emptyMessage}
                    action={list.hasActiveQuery && (
                      <button type="button" className="ijp-btn ijp-btn--soft" onClick={() => { list.setSearchInput(''); list.clearFilters(); }}>Clear search & filters</button>
                    )}
                  />
                )}
              </td></tr>
            ) : (
              list.items.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.className} title={typeof row[c.key] === 'string' ? row[c.key] : undefined}>
                      {c.render ? c.render(row) : row[c.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={list.page} totalPages={list.totalPages} total={list.total} pageSize={list.pageSize} label={countLabel} onChange={list.setPage} disabled={list.loading} />
    </section>
  );
}
