import { WEEK_DAYS } from "../services/mockConfigurationData";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

/* ------------------------------ dates ------------------------------ */

/** "2027-01-01" -> "01 Jan 2027" */
export function formatHolidayDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!match) return iso ?? "";
  return `${match[3]} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

/** Accepts "2027-01-01" or "01 Jan 2027"; returns an ISO date or "" when invalid. */
export function parseHolidayDate(value) {
  const text = String(value ?? "").trim();
  let year;
  let month;
  let day;
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (match) {
    [, year, month, day] = match.map(Number);
  } else if ((match = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(text))) {
    day = Number(match[1]);
    month = MONTHS.findIndex((name) => name.toLowerCase() === match[2].toLowerCase()) + 1;
    year = Number(match[3]);
  } else {
    return "";
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid =
    month >= 1 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
  return valid ? `${year}-${pad(month)}-${pad(day)}` : "";
}

/* ------------------------------ times ------------------------------ */

/** "14:00" -> "02:00 PM" */
export function formatShiftTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? "");
  if (!match) return value ?? "";
  const hours = Number(match[1]);
  return `${pad(hours % 12 || 12)}:${match[2]} ${hours >= 12 ? "PM" : "AM"}`;
}

/** "14:00" or "02:00 PM" -> "14:00"; "" when invalid. */
export function parseShiftTime(value) {
  const text = String(value ?? "").trim();
  let match = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (match) {
    const [h, m] = [Number(match[1]), Number(match[2])];
    return h < 24 && m < 60 ? `${pad(h)}:${pad(m)}` : "";
  }
  match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(text);
  if (match) {
    let h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 1 || h > 12 || m > 59) return "";
    h = (h % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0);
    return `${pad(h)}:${pad(m)}`;
  }
  return "";
}

/* ------------------------------ days ------------------------------ */

/** ["Monday".."Friday"] -> "Monday - Friday"; ["Monday","Wednesday"] -> "Monday, Wednesday". */
export function formatShiftDays(days) {
  const indexes = WEEK_DAYS.map((day, i) => (days.includes(day) ? i : -1)).filter((i) => i >= 0);
  if (indexes.length === 0) return "";
  const runs = [];
  indexes.forEach((index) => {
    const run = runs[runs.length - 1];
    if (run && index === run[run.length - 1] + 1) run.push(index);
    else runs.push([index]);
  });
  return runs
    .map((run) =>
      run.length >= 2
        ? `${WEEK_DAYS[run[0]]} - ${WEEK_DAYS[run[run.length - 1]]}`
        : WEEK_DAYS[run[0]],
    )
    .join(", ");
}

/** Inverse of formatShiftDays; also accepts "Mon/Tue" style abbreviations. Returns null if invalid. */
export function parseShiftDays(value) {
  const find = (token) =>
    WEEK_DAYS.find((day) => day.toLowerCase().startsWith(token.trim().toLowerCase().slice(0, 3)));
  const selected = new Set();
  for (const part of String(value ?? "").split(/[,;/|]/)) {
    if (!part.trim()) continue;
    const [from, to, ...extra] = part.split(/\s*-\s*/);
    const first = from && find(from);
    if (!first || extra.length) return null;
    if (to === undefined) {
      selected.add(first);
      continue;
    }
    const last = find(to);
    if (!last) return null;
    const [a, b] = [WEEK_DAYS.indexOf(first), WEEK_DAYS.indexOf(last)];
    if (a > b) return null;
    WEEK_DAYS.slice(a, b + 1).forEach((day) => selected.add(day));
  }
  return selected.size ? WEEK_DAYS.filter((day) => selected.has(day)) : null;
}

/* ------------------------------ csv ------------------------------ */

export function downloadCsv(filename, text) {
  const blob = new Blob([`\uFEFF${text}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Minimal RFC 4180 parser (quoted cells, escaped quotes, CRLF / LF). Returns an array of rows. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(cell);
      cell = "";
      rows.push(row);
      row = [];
    } else cell += char;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function csvCell(value) {
  let text = String(value ?? "");
  // Stop spreadsheets from running user text as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(columns, records) {
  const lines = [columns.map(([header]) => csvCell(header)).join(",")];
  records.forEach((record) =>
    lines.push(columns.map(([, get]) => csvCell(get(record))).join(",")),
  );
  return lines.join("\r\n");
}

export const HOLIDAY_COLUMNS = [
  ["Date", (h) => formatHolidayDate(h.date)],
  ["Holiday Name", (h) => h.name],
  ["Holiday Type", (h) => h.type],
  ["Description", (h) => h.description],
];

export const SHIFT_COLUMNS = [
  ["Shift Name", (s) => s.name],
  ["Shift Code", (s) => s.code],
  ["Start Time", (s) => formatShiftTime(s.startTime)],
  ["End Time", (s) => formatShiftTime(s.endTime)],
  ["Applicable Days", (s) => formatShiftDays(s.days)],
  ["Domain", (s) => s.domain],
  ["Status", (s) => s.status],
];

function headerIndexes(headerRow, aliases) {
  const header = headerRow.map((cell) => cell.trim().toLowerCase());
  return Object.fromEntries(
    Object.entries(aliases).map(([key, names]) => [
      key,
      header.findIndex((cell) => names.includes(cell)),
    ]),
  );
}

/**
 * Reads holidays from CSV rows (header row first).
 * Returns { records, skipped: [{ line, reason }], error }.
 */
export function holidaysFromRows(table, existing) {
  if (table.length < 2) {
    return { records: [], skipped: [], error: "The file has no data rows under the header." };
  }
  const index = headerIndexes(table[0], {
    date: ["date", "holiday date"],
    name: ["holiday name", "name"],
    type: ["holiday type", "type"],
    description: ["description"],
  });
  if (index.date < 0 || index.name < 0) {
    return {
      records: [],
      skipped: [],
      error: "Missing column(s). Required headers: Date, Holiday Name (optional: Holiday Type, Description).",
    };
  }
  const records = [];
  const skipped = [];
  const seen = new Set(existing.map((h) => `${h.date}|${h.name.toLowerCase()}`));
  table.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const name = (cells[index.name] ?? "").trim();
    const date = parseHolidayDate(cells[index.date]);
    if (!name) return skipped.push({ line, reason: "missing holiday name" });
    if (!date) return skipped.push({ line, reason: "invalid date (use YYYY-MM-DD or 01 Jan 2027)" });
    const key = `${date}|${name.toLowerCase()}`;
    if (seen.has(key)) return skipped.push({ line, reason: "already exists" });
    seen.add(key);
    records.push({
      id: `h-${date}-${Date.now()}-${i}`,
      date,
      name,
      type: (cells[index.type] ?? "").trim() || "Public Holiday",
      description: (cells[index.description] ?? "").trim(),
    });
  });
  return { records, skipped, error: "" };
}

export function shiftsFromRows(table, existing) {
  if (table.length < 2) {
    return { records: [], skipped: [], error: "The file has no data rows under the header." };
  }
  const index = headerIndexes(table[0], {
    name: ["shift name", "name"],
    code: ["shift code", "code"],
    start: ["start time", "start"],
    end: ["end time", "end"],
    days: ["applicable days", "days"],
    domain: ["domain"],
    status: ["status"],
  });
  const missing = ["name", "start", "end", "days"].filter((key) => index[key] < 0);
  if (missing.length) {
    return {
      records: [],
      skipped: [],
      error: "Missing column(s). Required headers: Shift Name, Start Time, End Time, Applicable Days.",
    };
  }
  const records = [];
  const skipped = [];
  const names = new Set(existing.map((s) => s.name.toLowerCase()));
  const codes = new Set(existing.map((s) => s.code.toLowerCase()).filter(Boolean));
  table.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (key) => (index[key] < 0 ? "" : (cells[index[key]] ?? "").trim());
    const name = get("name");
    const startTime = parseShiftTime(get("start"));
    const endTime = parseShiftTime(get("end"));
    const days = parseShiftDays(get("days"));
    const code = get("code");
    if (!name) return skipped.push({ line, reason: "missing shift name" });
    if (names.has(name.toLowerCase())) return skipped.push({ line, reason: "shift name already exists" });
    if (!startTime || !endTime) return skipped.push({ line, reason: "invalid start or end time" });
    if (startTime === endTime) return skipped.push({ line, reason: "start and end time are the same" });
    if (!days) return skipped.push({ line, reason: "invalid applicable days" });
    if (code && codes.has(code.toLowerCase())) return skipped.push({ line, reason: "shift code already exists" });
    names.add(name.toLowerCase());
    if (code) codes.add(code.toLowerCase());
    const status = get("status");
    records.push({
      id: `shift-${Date.now()}-${i}`,
      name,
      code,
      startTime,
      endTime,
      days,
      domain: get("domain") || "All domains",
      status: /^inactive$/i.test(status) ? "Inactive" : "Active",
      description: "",
    });
  });
  return { records, skipped, error: "" };
}

/** "Imported 3 holidays. Skipped 1: line 4 (already exists)." */
export function importSummary(noun, imported, skipped) {
  const parts = [`Imported ${imported} ${noun}${imported === 1 ? "" : "s"}.`];
  if (skipped.length) {
    const shown = skipped
      .slice(0, 3)
      .map((item) => `line ${item.line} (${item.reason})`)
      .join(", ");
    parts.push(`Skipped ${skipped.length}: ${shown}${skipped.length > 3 ? "…" : ""}.`);
  }
  return parts.join(" ");
}
