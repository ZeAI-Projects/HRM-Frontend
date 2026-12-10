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
