export const DEFAULT_FINANCIAL_YEAR = "2026-27";
export const FINANCIAL_YEARS = [DEFAULT_FINANCIAL_YEAR];

export const PAYROLL_PERIODS = [
  "April 2026",
  "May 2026",
  "June 2026",
  "July 2026",
  "August 2026",
  "September 2026",
  "October 2026",
  "November 2026",
  "December 2026",
  "January 2027",
  "February 2027",
  "March 2027",
];
export const DEFAULT_PAYROLL_PERIOD = "November 2026";

export const PAYROLL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MOCK_PAYROLL_SLIPS = [
  {
    id: "november-2026",
    month: "November 2026",
    monthNumber: 11,
    payDate: "30 Nov 2026",
    paymentDateLong: "Nov 30, 2026",
    status: "Processing",
  },
  {
    id: "october-2026",
    month: "October 2026",
    monthNumber: 10,
    payDate: "31 Oct 2026",
    paymentDateLong: "Oct 31, 2026",
    status: "Paid",
  },
  {
    id: "september-2026",
    month: "September 2026",
    monthNumber: 9,
    payDate: "30 Sep 2026",
    paymentDateLong: "Sep 30, 2026",
    status: "Paid",
  },
  {
    id: "august-2026",
    month: "August 2026",
    monthNumber: 8,
    payDate: "31 Aug 2026",
    paymentDateLong: "Aug 31, 2026",
    status: "Paid",
  },
  {
    id: "july-2026",
    month: "July 2026",
    monthNumber: 7,
    payDate: "31 Jul 2026",
    paymentDateLong: "Jul 31, 2026",
    status: "Paid",
  },
  {
    id: "june-2026",
    month: "June 2026",
    monthNumber: 6,
    payDate: "30 Jun 2026",
    paymentDateLong: "Jun 30, 2026",
    status: "Paid",
  },
  {
    id: "may-2026",
    month: "May 2026",
    monthNumber: 5,
    payDate: "31 May 2026",
    paymentDateLong: "May 31, 2026",
    status: "Paid",
  },
  {
    id: "april-2026",
    month: "April 2026",
    monthNumber: 4,
    payDate: "30 Apr 2026",
    paymentDateLong: "Apr 30, 2026",
    status: "Paid",
  },
  {
    id: "march-2026",
    month: "March 2026",
    monthNumber: 3,
    payDate: "31 Mar 2026",
    paymentDateLong: "Mar 31, 2026",
    status: "Paid",
  },
  {
    id: "february-2026",
    month: "February 2026",
    monthNumber: 2,
    payDate: "28 Feb 2026",
    paymentDateLong: "Feb 28, 2026",
    status: "Paid",
  },
];

export const MOCK_SALARY_SLIP_DETAILS = {
  companyName: "ZeAI soft",
  employeeName: "John Doe",
  employeeId: "ZeAI001",
  email: "john.doe@zeaisoft.com",
  domain: "Resource & Development",
  role: "Tech Trainee",
  bankName: "ICICI Bank",
  joiningDate: "18 Feb 2022",
  daysPaid: 29,
  earnings: [
    { label: "Basic salary", amount: 45000 },
    { label: "House rent allowance", amount: 22500 },
    { label: "Conveyance Allowance", amount: 0 },
    { label: "Special allowance", amount: 0 },
    { label: "Medical Allowance", amount: 0 },
  ],
  totalEarnings: 90000,
  deductions: [
    { label: "Professional Tax (PT)", amount: 5400 },
    { label: "Income Tax (TDS)", amount: 200 },
    { label: "Advance / Loan", amount: 0 },
    { label: "Other Deductions", amount: 10000 },
  ],
  totalDeductions: 17500,
  netPay: 72500,
  netPayWords: "Seventy-two thousand five hundred rupees only",
};

/* ------------------------------------------------------------------ */
/* Team payroll (HR Executive / HR Manager)                            */
/* ------------------------------------------------------------------ */

export const COMPANY_NAME = "ZeAI soft";

/** Line items shared by the slip, the edit view and the Create Payslip form. */
export const EARNING_COMPONENTS = [
  { key: "basic", label: "Basic Salary" },
  { key: "hra", label: "House Rent Allowance" },
  { key: "conveyance", label: "Conveyance Allowance" },
  { key: "special", label: "Special Allowance" },
  { key: "medical", label: "Medical Allowance" },
];

export const DEDUCTION_COMPONENTS = [
  { key: "pt", label: "Professional Tax" },
  { key: "tds", label: "Income Tax (TDS)" },
  { key: "advance", label: "Advance / Loan" },
  { key: "other", label: "Other Deduction" },
];

export const REVIEW_STATUSES = ["Pending", "Paid"];
export const ATTENTION_LEVELS = ["None", "Input Check", "Review Required"];
export const BANK_NAMES = [
  "ICICI Bank",
  "HDFC Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
];

const ROLE_BY_DOMAIN = {
  "Product Design": "Product Designer",
  Engineering: "Software Engineer",
  "Human Resources": "HR Associate",
  Finance: "Finance Analyst",
  Marketing: "Marketing Executive",
  Operations: "Operations Associate",
  Design: "UI Designer",
  Sales: "Sales Executive",
  "Customer Success": "Customer Success Associate",
};
export const PAYROLL_DOMAINS = Object.keys(ROLE_BY_DOMAIN);

const emailFor = (name) =>
  `${name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ +/g, ".")}@zeaisoft.com`;

/** Split a gross / deduction total into the standard salary components. */
function splitEarnings(gross) {
  const basic = Math.round(gross * 0.5);
  const hra = Math.round(gross * 0.25);
  const conveyance = Math.round(gross * 0.1);
  const special = Math.round(gross * 0.1);
  const amounts = {
    basic,
    hra,
    conveyance,
    special,
    medical: gross - basic - hra - conveyance - special,
  };
  return EARNING_COMPONENTS.map(({ key, label }) => ({
    key,
    label,
    amount: amounts[key],
  }));
}

function splitDeductions(total) {
  const pt = Math.round((total * 0.4) / 100) * 100;
  const tds = Math.round((total * 0.45) / 100) * 100;
  const amounts = { pt, tds, advance: 0, other: total - pt - tds };
  return DEDUCTION_COMPONENTS.map(({ key, label }) => ({
    key,
    label,
    amount: amounts[key],
  }));
}

function buildTeamRecord(index, employee, pay) {
  return {
    id: `payroll-${employee.employeeId.toLowerCase()}-november-2026`,
    employeeId: employee.employeeId,
    employeeName: employee.employeeName,
    email: emailFor(employee.employeeName),
    domain: employee.domain,
    role: employee.role ?? ROLE_BY_DOMAIN[employee.domain],
    bankName: BANK_NAMES[index % BANK_NAMES.length],
    joiningDate: employee.joiningDate,
    period: DEFAULT_PAYROLL_PERIOD,
    payDate: "2026-11-30",
    totalDays: 30,
    payableDays: pay.payableDays,
    earnings: splitEarnings(pay.gross),
    deductions: splitDeductions(pay.deductions),
    status: pay.status,
    attention: pay.attention,
  };
}

const DESIGN_ROWS = [
  ["ZeAI001", "John Doe", "Product Design", 30, 90000, 17500, "Pending", "None"],
  ["ZeAI002", "Maya Chen", "Engineering", 30, 86000, 11800, "Pending", "None"],
  ["ZeAI1007", "Noah Patel", "Human Resources", 30, 72000, 8500, "Paid", "Input Check"],
  ["ZeAI1022", "Ava Kim", "Finance", 30, 94000, 12400, "Paid", "Review Required"],
  ["ZeAI1056", "Liam Carter", "Marketing", 30, 68000, 8700, "Paid", "None"],
  ["ZeAI1081", "Sophia Reed", "Engineering", 30, 91000, 11900, "Paid", "None"],
  ["ZeAI1113", "Ethan Brooks", "Operations", 29, 78000, 9200, "Pending", "Input Check"],
  ["ZeAI1094", "Isla Morgan", "Design", 30, 83000, 10100, "Pending", "None"],
  ["ZeAI1068", "Arjun Rao", "Sales", 28, 76000, 8600, "Paid", "Review Required"],
  ["ZeAI1132", "Zoe Turner", "Customer Success", 30, 70000, 7900, "Paid", "None"],
];

const MORE_NAMES = [
  "Aarav Mehta", "Diya Sharma", "Kabir Singh", "Meera Iyer", "Rohan Gupta",
  "Ananya Das", "Vikram Nair", "Priyanka Joshi", "Siddharth Menon", "Kavya Reddy",
  "Aditya Verma", "Nisha Kapoor", "Rahul Bose", "Sneha Pillai", "Karan Malhotra",
  "Tanvi Desai", "Harsh Vyas", "Ishita Roy", "Manish Kulkarni", "Pooja Bhatt",
  "Yash Agarwal", "Riya Sen", "Nikhil Rao", "Shruti Nambiar", "Varun Chopra",
  "Anjali Mishra", "Dev Patel", "Lavanya Krishnan", "Arnav Saxena", "Bhavna Shah",
  "Tarun Jain", "Neha Banerjee", "Omkar Patil", "Sana Khan", "Rishi Thakur",
  "Divya Ghosh", "Gaurav Sinha", "Pallavi Hegde", "Sameer Qureshi", "Trisha Dutta",
];

const NEW_JOINERS = [
  "Farhan Ali",
  "Leena George",
  "Mohit Bansal",
  "Nandini Rao",
  "Utkarsh Pandey",
];

const pad = (value) => String(value).padStart(2, "0");
const joiningDateFor = (i) =>
  `${2019 + (i % 5)}-${pad((i % 12) + 1)}-${pad((i % 27) + 1)}`;

const designEmployees = DESIGN_ROWS.map(([employeeId, employeeName, domain], i) => ({
  employeeId,
  employeeName,
  domain,
  joiningDate: i === 0 ? "2022-02-18" : joiningDateFor(i + 3),
}));

const moreEmployees = MORE_NAMES.map((employeeName, i) => ({
  employeeId: `ZeAI${1140 + i * 3}`,
  employeeName,
  domain: PAYROLL_DOMAINS[(i + 2) % PAYROLL_DOMAINS.length],
  joiningDate: joiningDateFor(i),
}));

const newJoiners = NEW_JOINERS.map((employeeName, i) => ({
  employeeId: `ZeAI${1301 + i}`,
  employeeName,
  domain: PAYROLL_DOMAINS[(i * 2 + 1) % PAYROLL_DOMAINS.length],
  joiningDate: `2026-${pad(9 + (i % 3))}-${pad(i * 4 + 1)}`,
}));

/** Everyone HR can create a payslip for (new joiners have no payslip yet). */
export const PAYROLL_EMPLOYEES = [...designEmployees, ...moreEmployees, ...newJoiners].map(
  (employee) => ({
    ...employee,
    email: emailFor(employee.employeeName),
    role: ROLE_BY_DOMAIN[employee.domain],
  }),
);

export const HR_MANAGER_PAYROLL_RECORD = buildTeamRecord(
  0,
  {
    employeeId: "ZeAI004",
    employeeName: "Gray Williams",
    domain: "Human Resources",
    role: "HR Manager",
    joiningDate: "2020-04-15",
  },
  {
    payableDays: 30,
    gross: 115000,
    deductions: 18500,
    status: "Paid",
    attention: "None",
  },
);

export const MOCK_TEAM_PAYROLL = [
  ...DESIGN_ROWS.map(([, , , payableDays, gross, deductions, status, attention], i) =>
    buildTeamRecord(i, designEmployees[i], {
      payableDays,
      gross,
      deductions,
      status,
      attention,
    }),
  ),
  ...moreEmployees.map((employee, i) => {
    const gross = 60000 + ((i * 7919) % 38) * 1000;
    return buildTeamRecord(i + DESIGN_ROWS.length, employee, {
      gross,
      deductions: Math.round((gross * (0.1 + (i % 5) * 0.01)) / 100) * 100,
      payableDays: i % 9 === 4 ? 28 + (i % 3) : 30,
      status: i % 3 === 0 ? "Pending" : "Paid",
      attention:
        i % 7 === 2 ? "Review Required" : i % 5 === 3 ? "Input Check" : "None",
    });
  }),
];
