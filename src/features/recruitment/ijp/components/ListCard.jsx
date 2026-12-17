import { useState } from 'react';
import { rowActivationProps } from '@/utils/rowActivation';
import { FilterIcon, SearchIcon, SortIcon } from './icons';
import FilterPopover from './FilterPopover';
import Pagination from './Pagination';
import { EmptyState, ErrorState, LoadingRows } from './StateViews';
import useAsync from '../hooks/useAsync';
import { fetchFilterOptions } from '../services/ijpApi';

/**
 * Shared card used by both tabs: title, search, filter, sortable table, states, pagination.
 * `columns`: [{ key, label, sortable, render?, className? }]
 */
export default function ListCard({ title, subtitle, list, columns, renderActions, onRowClick, actionsWidth, countLabel, emptyTitle, emptyMessage, searchPlaceholder = 'Search by Job title or role', fetchOptions = fetchFilterOptions, optionsKey = 'filter-options', FilterComponent = FilterPopover, tableClassName = '' }) {
  const [filterOpen, setFilterOpen] = useState(false);
  // filter options are fetched lazily, on first open
  const [optionsWanted, setOptionsWanted] = useState(false);
  const opts = useAsync(fetchOptions, optionsKey, optionsWanted);
  const activeFilters = Object.values(list.filters).filter(Boolean).length;

  return (
    <section className="ijp-card">
      <div className="ijp-card__head">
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
              <FilterComponent
                filters={list.filters}
                options={opts.data || { locations: [], roles: [] }}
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
        <table className={`ijp-table ${tableClassName}`.trim()}>
          <thead>
            <tr>
              {columns.map((c) => {
                const active = list.sort.sortBy === c.key;
                return (
                  <th key={c.key} aria-sort={active ? (list.sort.sortOrder === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable ? (
                      <button type="button" className="ijp-th-btn" onClick={() => list.toggleSort(c.key)}>
                        {c.label}<SortIcon dir={active ? list.sort.sortOrder : undefined} />
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
              <th className="ijp-th-action" style={{ width: actionsWidth }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <LoadingRows cols={columns.length + 1} />
            ) : list.error || list.items.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="ijp-td-state">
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
                <tr key={row.id} {...(onRowClick ? rowActivationProps(() => onRowClick(row), `View ${row.title ?? row.candidateName ?? row.employeeName ?? row.name ?? 'record'} details`) : {})}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.className} title={typeof row[c.key] === 'string' ? row[c.key] : undefined}>
                      {c.render ? c.render(row) : row[c.key] ?? '—'}
                    </td>
                  ))}
                  <td className="ijp-td-action"><div className="ijp-actions">{renderActions(row)}</div></td>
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
