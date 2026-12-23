import { PAYROLL_MONTHS } from "../services/mockPayrollData";

export function filterPayrollSlips(slips, filters) {
  const query = filters.searchTerm.trim().toLowerCase();
  let startMonth = filters.startMonth
    ? PAYROLL_MONTHS.indexOf(filters.startMonth) + 1
    : 1;
  let endMonth = filters.endMonth
    ? PAYROLL_MONTHS.indexOf(filters.endMonth) + 1
    : 12;

  if (startMonth > endMonth) {
    [startMonth, endMonth] = [endMonth, startMonth];
  }

  return slips.filter((slip) => {
    const matchesSearch =
      !query ||
      slip.month.toLowerCase().includes(query) ||
      slip.payDate.toLowerCase().includes(query);
    const matchesMonth =
      slip.monthNumber >= startMonth && slip.monthNumber <= endMonth;
    const matchesStatus = !filters.status || slip.status === filters.status;

    return matchesSearch && matchesMonth && matchesStatus;
  });
}

export function paginatePayrollSlips(slips, page, pageSize) {
  const startIndex = (page - 1) * pageSize;
  return slips.slice(startIndex, startIndex + pageSize);
}

/* ------------------------------------------------------------------ */
/* Money                                                               */
/* ------------------------------------------------------------------ */

/** ₹72,500.00 - used on the salary slip. */
export function formatCurrency(amount) {
  const value = Number(amount || 0);
  return `${value < 0 ? "-" : ""}\u20B9${Math.abs(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** INR 72,500 - used in the review table. */
export function formatInr(amount) {
  return `INR ${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

/** ₹72,500 - used on summary cards. */
export function formatRupees(amount) {
  const value = Number(amount || 0);
  return `${value < 0 ? "-" : ""}\u20B9${Math.abs(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

/** Keep digits and one decimal point (max 2 decimals) while the user types. */
export function sanitizeAmountInput(value) {
  const cleaned = String(value).replace(/[^\d.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join("").slice(0, 2)}`;
}

export function toAmount(value) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
}

/** Sum of `{ amount }` items. Rounded to paise to avoid float drift. */
export function sumAmounts(items) {
  const total = items.reduce((sum, item) => sum + toAmount(item.amount), 0);
  return Math.round(total * 100) / 100;
}

const ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = [
  "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty",
  "ninety",
];

function wordsBelowHundred(n) {
  if (n < 20) return ONES[n];
  const unit = n % 10;
  return unit ? `${TENS[Math.floor(n / 10)]}-${ONES[unit]}` : TENS[n / 10];
}

function wordsBelowThousand(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundreds) parts.push(`${ONES[hundreds]} hundred`);
  if (rest) parts.push(wordsBelowHundred(rest));
  return parts.join(" ");
}

function integerToIndianWords(n) {
  if (n === 0) return "zero";
  const units = [
    [10000000, "crore"],
    [100000, "lakh"],
    [1000, "thousand"],
  ];
  const parts = [];
  let rest = n;
  for (const [size, name] of units) {
    const count = Math.floor(rest / size);
    if (count) {
      parts.push(`${integerToIndianWords(count)} ${name}`);
      rest %= size;
    }
  }
  if (rest) parts.push(wordsBelowThousand(rest));
  return parts.join(" ");
}

/** 72500 -> "Seventy-two thousand five hundred rupees only" (Indian numbering). */
export function amountInWords(amount) {
  const total = Math.max(0, Math.round(toAmount(amount) * 100));
  const rupees = Math.floor(total / 100);
  const paise = total % 100;
  let text = `${integerToIndianWords(rupees)} ${rupees === 1 ? "rupee" : "rupees"}`;
  if (paise) text += ` and ${integerToIndianWords(paise)} paise`;
  text += " only";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

/** "2026-11-30" -> "30 Nov 2026" */
export function formatDisplayDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "November 2026" -> { year: 2026, monthIndex: 10 } */
function parsePeriod(period) {
  const [monthName, year] = String(period).split(" ");
  const monthIndex = PAYROLL_MONTHS.indexOf(monthName);
  if (monthIndex < 0 || !year) return null;
  return { year: Number(year), monthIndex };
}

export function daysInPeriod(period) {
  const parsed = parsePeriod(period);
  if (!parsed) return 30;
  return new Date(Date.UTC(parsed.year, parsed.monthIndex + 1, 0)).getUTCDate();
}

/** Default pay date for a period: its last day, as an ISO date. */
export function lastDayOfPeriod(period) {
  const parsed = parsePeriod(period);
  if (!parsed) return "";
  const day = daysInPeriod(period);
  return `${parsed.year}-${String(parsed.monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Team payroll                                                        */
/* ------------------------------------------------------------------ */

export function recordTotals(record) {
  const gross = sumAmounts(record.earnings);
  const deductions = sumAmounts(record.deductions);
  return {
    gross,
    deductions,
    net: Math.round((gross - deductions) * 100) / 100,
  };
}

export function summarizeTeamPayroll(records) {
  return records.reduce(
    (summary, record) => {
      const totals = recordTotals(record);
      return {
        employeeCount: summary.employeeCount + 1,
        gross: summary.gross + totals.gross,
        deductions: summary.deductions + totals.deductions,
        net: summary.net + totals.net,
      };
    },
    { employeeCount: 0, gross: 0, deductions: 0, net: 0 },
  );
}

export function filterTeamPayroll(records, filters) {
  const query = (filters.searchTerm ?? "").trim().toLowerCase();

  return records.filter((record) => {
    const matchesSearch =
      !query ||
      record.employeeName.toLowerCase().includes(query) ||
      record.employeeId.toLowerCase().includes(query) ||
      record.domain.toLowerCase().includes(query);
    const matchesStatus = !filters.status || record.status === filters.status;
    const matchesAttention =
      !filters.attention || record.attention === filters.attention;
    const matchesDomain = !filters.domain || record.domain === filters.domain;

    return matchesSearch && matchesStatus && matchesAttention && matchesDomain;
  });
}

/** Slip layout used by SalarySlipDetailsPage for one team payroll record. */
export function recordToSlipDetails(record, companyName) {
  return {
    companyName,
    employeeName: record.employeeName,
    employeeId: record.employeeId,
    email: record.email,
    domain: record.domain,
    role: record.role,
    bankName: record.bankName,
    joiningDate: formatDisplayDate(record.joiningDate),
    daysPaid: record.payableDays,
    totalDays: record.totalDays,
    earnings: record.earnings,
    deductions: record.deductions,
  };
}

/** Page buttons with ellipses: 1 2 3 … 9 10. */
export function getPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 1, total - 2].forEach((page) => pages.add(page));

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push("ellipsis");
    items.push(page);
  });
  return items;
}
