export type ProfileUpdateSection =
  | "Personal Details"
  | "Education Details"
  | "Professional Details"
  | "Documents Details";

export type ProfileUpdateStatus = "Pending" | "Approved" | "Rejected";

export interface ProfileFieldDiff {
  field: string;
  previousValue: string;
  requestedValue: string;
}

export interface ProfileUpdateRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  section: ProfileUpdateSection;
  summary: string;
  requestedOn: string;
  status: ProfileUpdateStatus;
  changes: ProfileFieldDiff[];
  reviewedBy?: string;
}

export const PROFILE_UPDATE_SECTIONS: ProfileUpdateSection[] = [
  "Personal Details",
  "Education Details",
  "Professional Details",
  "Documents Details",
];

export const PROFILE_UPDATE_STATUSES: ProfileUpdateStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
];

export const INITIAL_PROFILE_UPDATE_REQUESTS: ProfileUpdateRequest[] = [
  {
    id: "pu-1001",
    employeeId: "ZeAI001",
    employeeName: "John Doe",
    department: "Human Resources",
    section: "Personal Details",
    summary: "Mobile Number & Residential Address",
    requestedOn: "2026-12-21",
    status: "Pending",
    changes: [
      {
        field: "Mobile Number",
        previousValue: "+91 98765 43210",
        requestedValue: "+91 98765 55412",
      },
      {
        field: "Residential Address",
        previousValue: "24, Lake View Road, Park Street, Chennai",
        requestedValue: "42, Greenways Road, Adyar, Chennai - 600020",
      },
    ],
  },
  {
    id: "pu-1002",
    employeeId: "ZeAI005",
    employeeName: "Arjun Nair",
    department: "Engineering",
    section: "Education Details",
    summary: "Added AWS Solutions Architect Certification",
    requestedOn: "2026-12-20",
    status: "Pending",
    changes: [
      {
        field: "Certification",
        previousValue: "Agile Delivery Practitioner",
        requestedValue:
          "Agile Delivery Practitioner, AWS Certified Solutions Architect",
      },
      {
        field: "Technical Skills",
        previousValue: "React, TypeScript, REST APIs",
        requestedValue: "React, TypeScript, REST APIs, AWS Lambda",
      },
    ],
  },
  {
    id: "pu-1003",
    employeeId: "ZeAI006",
    employeeName: "Sneha Kulkarni",
    department: "Design",
    section: "Documents Details",
    summary: "Updated Passport & PAN Verification Document",
    requestedOn: "2026-12-18",
    status: "Pending",
    changes: [
      {
        field: "PAN Card",
        previousValue: "PAN_2022.pdf (1.1 MB)",
        requestedValue: "PAN_Verified_2026.pdf (1.3 MB)",
      },
    ],
  },
  {
    id: "pu-1004",
    employeeId: "ZeAI007",
    employeeName: "Neha Kapoor",
    department: "Quality Assurance",
    section: "Personal Details",
    summary: "Emergency Contact & Marital Status",
    requestedOn: "2026-12-16",
    status: "Approved",
    reviewedBy: "Gray Williams",
    changes: [
      {
        field: "Marital Status",
        previousValue: "Single",
        requestedValue: "Married",
      },
      {
        field: "Emergency Contact",
        previousValue: "Rajesh Kapoor (+91 98401 41274)",
        requestedValue: "Vikram Malhotra · Spouse (+91 98401 77890)",
      },
    ],
  },
  {
    id: "pu-1005",
    employeeId: "ZeAI008",
    employeeName: "Rohan Deshmukh",
    department: "Engineering",
    section: "Professional Details",
    summary: "Added Previous Employment Record",
    requestedOn: "2026-12-14",
    status: "Approved",
    reviewedBy: "Gray Williams",
    changes: [
      {
        field: "Previous Experience",
        previousValue: "2 years 1 month",
        requestedValue: "3 years 8 months (Added CloudScale Solutions)",
      },
    ],
  },
  {
    id: "pu-1006",
    employeeId: "ZeAI009",
    employeeName: "Kavya Subramanian",
    department: "Product",
    section: "Documents Details",
    summary: "Address Proof Re-upload",
    requestedOn: "2026-12-11",
    status: "Rejected",
    reviewedBy: "Gray Williams",
    changes: [
      {
        field: "Aadhaar Card",
        previousValue: "Aadhaar_Card.pdf (2.1 MB)",
        requestedValue: "Aadhaar_Scan_Draft.png (Blurred scan)",
      },
    ],
  },
  {
    id: "pu-1007",
    employeeId: "ZeAI002",
    employeeName: "Maya Chen",
    department: "Engineering",
    section: "Education Details",
    summary: "Updated Postgraduate Specialization",
    requestedOn: "2026-12-09",
    status: "Pending",
    changes: [
      {
        field: "Specialization",
        previousValue: "Computer Science",
        requestedValue: "Distributed Systems & Cloud Computing",
      },
    ],
  },
  {
    id: "pu-1008",
    employeeId: "ZeAI1044",
    employeeName: "Sarah Wilson",
    department: "Design",
    section: "Personal Details",
    summary: "Blood Group & Personal Email Correction",
    requestedOn: "2026-12-06",
    status: "Approved",
    reviewedBy: "Gray Williams",
    changes: [
      {
        field: "Blood Group",
        previousValue: "O+",
        requestedValue: "A+",
      },
      {
        field: "Personal Email",
        previousValue: "sarah.w@email.com",
        requestedValue: "sarah.wilson@email.com",
      },
    ],
  },
];
