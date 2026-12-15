const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-07-20" or ISO string -> "20 Jul 2026" */
export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatExperience(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

/** Builds [1, 2, 3, '…', 8, 9] style page lists. */
export function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, '…', total - 1, total];
  if (current >= total - 2) return [1, 2, '…', total - 2, total - 1, total];
  return [1, '…', current - 1, current, current + 1, '…', total];
}
