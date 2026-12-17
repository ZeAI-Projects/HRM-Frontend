import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../services/ijpApi';
import useDebouncedValue from './useDebouncedValue';

const EMPTY_FILTERS = { startDate: '', endDate: '', location: '', role: '' };

/**
 * Server-driven list state: search (debounced), sort, filters, pagination.
 * `fetcher(params, { signal })` must resolve to { items, total }.
 */
export default function usePagedList(fetcher, { pageSize = 10 } = {}) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState({ sortBy: '', sortOrder: 'asc' });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [state, setState] = useState({ items: [], total: 0, loading: true, error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  const search = useDebouncedValue(searchInput.trim(), 400);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  // reset to first page whenever the query changes
  useEffect(() => {
    setPage(1);
  }, [search, sort, filters]);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    fetcherRef
      .current(
        {
          page,
          pageSize,
          search,
          sortBy: sort.sortBy,
          sortOrder: sort.sortBy ? sort.sortOrder : '',
          ...filters,
        },
        { signal: controller.signal },
      )
      .then(({ items, total }) => setState({ items, total, loading: false, error: '' }))
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
        setState((s) => ({ ...s, items: [], total: 0, loading: false, error: getErrorMessage(err) }));
      });
    return () => controller.abort();
  }, [page, pageSize, search, sort, filters, reloadKey]);

  const toggleSort = useCallback((key) => {
    setSort((s) =>
      s.sortBy === key
        ? { sortBy: key, sortOrder: s.sortOrder === 'asc' ? 'desc' : 'asc' }
        : { sortBy: key, sortOrder: 'asc' },
    );
  }, []);

  const hasActiveQuery = !!(search || Object.values(filters).some(Boolean));
  const totalPages = Math.max(1, Math.ceil(state.total / pageSize));

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, totalPages));
  }, [totalPages]);

  return {
    ...state,
    page,
    pageSize,
    totalPages,
    setPage,
    searchInput,
    setSearchInput,
    sort,
    toggleSort,
    filters,
    applyFilters: setFilters,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    hasActiveQuery,
    reload: () => setReloadKey((k) => k + 1),
  };
}
