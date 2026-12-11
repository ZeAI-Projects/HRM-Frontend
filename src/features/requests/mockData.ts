export interface LeaveBalance {
  id: string;
  name: string;
  amount: string;
  unit: string;
  carryForward: string;
  encashment: string;
  note?: string;
}

export const LEAVE_BALANCES: LeaveBalance[] = [
  {
    id: "casual",
    name: "Casual Leave",
    amount: "1",
    unit: "Day/Month",
    carryForward: "No",
    encashment: "No",
  },
  {
    id: "sick",
    name: "Sick Leave",
    amount: "1",
    unit: "Day/Month",
    carryForward: "Yes",
    encashment: "No",
  },
  {
    id: "earned",
    name: "Earned Leave",
    amount: "0",
    unit: "Day/Month",
    carryForward: "No",
    encashment: "No",
    note: "After 1 year",
  },
  {
    id: "marriage",
    name: "Marriage Leave",
    amount: "10",
    unit: "Calendar Days",
    carryForward: "No",
    encashment: "No",
  },
  {
    id: "paternity",
    name: "Paternity Leave",
    amount: "10",
    unit: "Calendar Days",
    carryForward: "No",
    encashment: "No",
  },
  {
    id: "maternity",
    name: "Maternity Leave",
    amount: "26",
    unit: "Weeks",
    carryForward: "No",
    encashment: "No",
  },
];

export const LEAVE_TITLE_OPTIONS = [
  "Family function",
  "Medical appointment",
  "Personal day",
  "Rest and recovery",
  "Family visit",
  "Annual checkup",
  "Family care",
  "Flu recovery",
  "Personal event",
  "Medical follow-up",
];

export const PROJECT_OPTIONS = ["Project Phoenix", "HR Operations", "Internal"];

export const PERMISSION_TITLE_OPTIONS = [
  "Personal appointment",
  "Family commitment",
  "Medical appointment",
  "Bank visit",
  "Early log off",
  "School appointment",
  "Home emergency",
  "Relocation work",
  "Document renewal",
  "Health check",
];

export const PERMISSION_TIME_OPTIONS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

export interface PermissionSummary {
  available: number;
  used: number;
  availableDescription: string;
  usedDescription: string;
  availableMetaLeft: string;
  availableMetaRight: string;
  usedMetaLeft: string;
  usedMetaRight: string;
}

export const PERMISSION_SUMMARY: PermissionSummary = {
  available: 5,
  used: 3,
  availableDescription: "Configured permission allowance",
  usedDescription: "Total approved permission time this month",
  availableMetaLeft: "Remaining balance",
  availableMetaRight: "As per company policy",
  usedMetaLeft: "Current month",
  usedMetaRight: "Based on approved requests",
};

export interface PermissionBalanceSummary {
  available: number;
  used: number;
  availableTitle: string;
  usedTitle: string;
  availableDescription: string;
  usedDescription: string;
}

export const PERMISSION_BALANCE_SUMMARY: PermissionBalanceSummary = {
  available: 2,
  used: 1,
  availableTitle: "Permission Balance",
  usedTitle: "Permission Used",
  availableDescription: "Your available balance for Permission",
  usedDescription: "Total approved permission used",
};
