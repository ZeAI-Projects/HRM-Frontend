export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const SHIFT_STATUSES = ["Active", "Inactive"];

/** Options listed under "Holiday Type" on the Add Holiday form. */
export const HOLIDAY_TYPE_OPTIONS = ["National", "Religious", "Regional", "Other"];

export const HOLIDAY_YEARS = [2026, 2027, 2028];
export const DEFAULT_HOLIDAY_YEAR = 2027;

export const MOCK_SHIFTS = [
  { id: "shift-morning", name: "Morning Shift", code: "MRN-01", startTime: "08:30", endTime: "17:30", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], domain: "Tech Trainee", status: "Active", description: "" },
  { id: "shift-general", name: "General Shift", code: "GEN-01", startTime: "09:00", endTime: "18:00", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], domain: "Tech Lead", status: "Active", description: "" },
  { id: "shift-evening", name: "Evening Shift", code: "EVE-01", startTime: "14:00", endTime: "22:00", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], domain: "Business Analyst", status: "Active", description: "" },
  { id: "shift-night", name: "Night Shift", code: "NGT-01", startTime: "22:00", endTime: "06:00", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], domain: "Marketing Intern", status: "Active", description: "" },
  { id: "shift-weekend", name: "Weekend Support", code: "WKD-01", startTime: "10:00", endTime: "18:00", days: ["Saturday", "Sunday"], domain: "IT support", status: "Inactive", description: "" },
  { id: "shift-flexible", name: "Flexible Shift", code: "FLX-01", startTime: "09:30", endTime: "18:30", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], domain: "HR associate", status: "Active", description: "" },
  { id: "shift-part-time", name: "Part-time Shift", code: "PT-01", startTime: "08:00", endTime: "12:00", days: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], domain: "Support", status: "Active", description: "" },
];

export const MOCK_HOLIDAYS = [
  { id: "h-2027-01-01", date: "2027-01-01", name: "New Year's Day", type: "Public Holiday", description: "" },
  { id: "h-2027-01-26", date: "2027-01-26", name: "Republic Day", type: "Public Holiday", description: "" },
  { id: "h-2027-03-22", date: "2027-03-22", name: "Holi", type: "Public Holiday", description: "" },
  { id: "h-2027-03-26", date: "2027-03-26", name: "Good Friday", type: "Public Holiday", description: "" },
  { id: "h-2027-08-15", date: "2027-08-15", name: "Independence Day", type: "Public Holiday", description: "" },
  { id: "h-2027-10-29", date: "2027-10-29", name: "Halloween", type: "Optional Holiday", description: "" },
  { id: "h-2027-11-04", date: "2027-11-04", name: "Diwali", type: "Public Holiday", description: "" },
  { id: "h-2027-12-25", date: "2027-12-25", name: "Christmas Day", type: "Public Holiday", description: "" },
  { id: "h-2026-01-01", date: "2026-01-01", name: "New Year's Day", type: "Public Holiday", description: "" },
  { id: "h-2026-01-26", date: "2026-01-26", name: "Republic Day", type: "Public Holiday", description: "" },
  { id: "h-2026-08-15", date: "2026-08-15", name: "Independence Day", type: "Public Holiday", description: "" },
  { id: "h-2026-11-08", date: "2026-11-08", name: "Diwali", type: "Public Holiday", description: "" },
  { id: "h-2026-12-25", date: "2026-12-25", name: "Christmas Day", type: "Public Holiday", description: "" },
];
