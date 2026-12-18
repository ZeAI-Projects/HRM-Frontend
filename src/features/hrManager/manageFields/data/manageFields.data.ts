export interface ConfigurationValue {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface ConfigurationField {
  id: string;
  name: string;
  description: string;
  values: ConfigurationValue[];
}

function values(prefix: string, items: Array<[string, string?]>): ConfigurationValue[] {
  return items.map(([name, description = ""], index) => ({
    id: `${prefix}-${index + 1}`,
    name,
    description,
    active: true,
  }));
}

/** Mock configuration fields for HR Manager > Configurations > Manage Fields. Replace with the API response. */
export const INITIAL_CONFIGURATION_FIELDS: ConfigurationField[] = [
  {
    id: "employee-type",
    name: "Employee Type",
    description: "Employment categories",
    values: values("employee-type", [
      ["Lead"],
      ["Tech Trainee"],
      ["Intern"],
      ["HR"],
      ["HR Executive"],
      ["Other Roles"],
    ]),
  },
  {
    id: "project",
    name: "Project",
    description: "Project names",
    values: values("project", [
      ["HR Operations Portal", "Internal HR workspace project"],
      ["Workforce Analytics", "Reporting and workforce insights"],
      ["Employee Experience", "Employee-facing service project"],
      ["Legacy HR Workspace", "Retired project entry"],
    ]),
  },
  {
    id: "office-location",
    name: "Office Location",
    description: "Office locations",
    values: values("office-location", [
      ["Chennai Head Office", "Primary office"],
      ["Bengaluru Office", "Engineering hub"],
    ]),
  },
  {
    id: "shift",
    name: "Shift",
    description: "Shift timings, break duration and grace period",
    values: values("shift", [
      ["General Shift", "09:00 - 18:00"],
      ["Morning Shift", "06:00 - 15:00"],
      ["Night Shift", "21:00 - 06:00"],
    ]),
  },
  {
    id: "attendance-policy",
    name: "Attendance Policy",
    description: "Login, logout, late attendance and attendance rules",
    values: [],
  },
  {
    id: "leave-type",
    name: "Leave Type",
    description: "Casual, Sick and Earned Leave categories",
    values: values("leave-type", [["Casual Leave"], ["Sick Leave"], ["Earned Leave"]]),
  },
  {
    id: "leave-policy",
    name: "Leave Policy",
    description: "Leave allocation, accrual, eligibility and carry-forward rules",
    values: [],
  },
  {
    id: "permission-policy",
    name: "Permission Policy",
    description: "Monthly permission allowance and duration rules",
    values: [],
  },
  {
    id: "wfh-policy",
    name: "WFH Policy",
    description: "WFH eligibility and approval requirements",
    values: [],
  },
  {
    id: "approval-hierarchy",
    name: "Approval Hierarchy",
    description: "Approval levels and approver mapping",
    values: [],
  },
  {
    id: "holiday-calendar",
    name: "Holiday Calendar",
    description: "Holidays, dates and applicable locations",
    values: [],
  },
];
