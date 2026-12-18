import { KINDS, matchStatus } from './validation';

/** Template / export columns per list: [csv header, record key]. */
export const CSV_COLUMNS = {
  onboarding: [['Employee ID', 'employeeId'], ['Employee Name', 'employeeName'], ['Role', 'role'], ['Joined Date', 'joinedDate'], ['Status', 'status']],
  probation: [['Employee ID', 'employeeId'], ['Employee Name', 'employeeName'], ['Domain / Role', 'role'], ['Status', 'status']],
};

/** Quote a cell; neutralise leading = + - @ so a spreadsheet never runs user text as a formula. */
function csvCell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(kind, records) {
  const cols = CSV_COLUMNS[kind];
  const lines = [cols.map(([header]) => csvCell(header)).join(',')];
  records.forEach((r) => lines.push(cols.map(([, key]) => csvCell(r[key])).join(',')));
  return lines.join('\r\n');
}

export function downloadCsv(filename, text) {
  const blob = new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Minimal RFC 4180 parser (quoted cells, escaped quotes, CRLF / LF). Returns an array of rows. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const HEADER_ALIASES = {
  employeeId: ['employee id', 'id', 'emp id'],
  employeeName: ['employee name', 'name'],
  role: ['role', 'domain / role', 'domain/role', 'domain'],
  joinedDate: ['joined date', 'joining date', 'date of joining'],
  status: ['status'],
};

/**
 * Turns CSV text into record candidates for `kind`.
 * Returns { rows: [{ line, values }], error } – `error` is set when the header is unusable.
 */
export function rowsFromCsv(kind, text) {
  const table = parseCsv(text);
  if (table.length < 2) return { rows: [], error: 'The file has no data rows. Add at least one employee under the header row.' };
  const header = table[0].map((h) => h.trim().toLowerCase());
  const needed = CSV_COLUMNS[kind].map(([, key]) => key);
  const index = {};
  needed.forEach((key) => { index[key] = header.findIndex((h) => HEADER_ALIASES[key].includes(h)); });
  const missing = needed.filter((key) => index[key] === -1);
  if (missing.length) {
    const labels = CSV_COLUMNS[kind].filter(([, key]) => missing.includes(key)).map(([label]) => label);
    return { rows: [], error: `Missing column${labels.length > 1 ? 's' : ''}: ${labels.join(', ')}. Download the template to see the expected format.` };
  }
  const rows = table.slice(1).map((cells, i) => {
    const values = {};
    needed.forEach((key) => { values[key] = (cells[index[key]] ?? '').trim(); });
    if (!values.status) values.status = KINDS[kind].statuses[0];
    else values.status = matchStatus(kind, values.status) || values.status;
    return { line: i + 2, values };
  });
  return { rows, error: '' };
}
