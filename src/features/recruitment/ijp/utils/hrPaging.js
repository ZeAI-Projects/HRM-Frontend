/**
 * Client-side search / filter / sort / paginate used by the HR-only mock services.
 * Mirrors the `{ items, total }` contract that usePagedList expects, so swapping in a
 * real backend only means replacing the fetchers that call this.
 *
 * options.searchKeys – record keys matched by the free-text search
 * options.dateKey    – record key compared against startDate / endDate
 */
export function pageRecords(records, params = {}, { searchKeys = [], dateKey = '' } = {}) {
  const search = String(params.search || '').trim().toLowerCase();
  const filtered = records.filter((record) => {
    const matchesSearch =
      !search || searchKeys.some((key) => String(record[key] ?? '').toLowerCase().includes(search));
    const date = dateKey ? record[dateKey] || '' : '';
    return (
      matchesSearch &&
      (!params.startDate || date >= params.startDate) &&
      (!params.endDate || date <= params.endDate) &&
      (!params.location || record.location === params.location) &&
      (!params.role || record.role === params.role) &&
      (!params.status || record.status === params.status)
    );
  });

  if (params.sortBy) {
    const direction = params.sortOrder === 'desc' ? -1 : 1;
    filtered.sort(
      (a, b) =>
        String(a[params.sortBy] ?? '').localeCompare(String(b[params.sortBy] ?? ''), undefined, {
          numeric: true,
          sensitivity: 'base',
        }) * direction,
    );
  }

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Number(params.pageSize) || 10);
  const start = (page - 1) * pageSize;
  return { items: filtered.slice(start, start + pageSize), total: filtered.length };
}
