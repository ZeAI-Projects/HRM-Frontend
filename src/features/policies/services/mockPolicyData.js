const documentRecord = (id, name) => ({
  id,
  name,
  type: "PDF Document",
  caption: "Illustrative filename",
});

export const MOCK_POLICIES = [
  {
    id: "employee-code-of-conduct",
    title: "Employee Code of Conduct",
    description:
      "Guidelines covering professional behaviour, workplace ethics and employee responsibilities.",
    documents: [
      documentRecord(
        "employee-code-of-conduct-vol-1",
        "Vol.1.Employee_Code_of_Conduct.pdf",
      ),
      documentRecord(
        "employee-code-of-conduct-vol-2",
        "Vol.2.Employee_Code_of_Conduct.pdf",
      ),
    ],
  },
  {
    id: "leave-policy",
    title: "Leave Policy",
    description:
      "Rules and guidelines governing employee leave entitlements and leave application procedures.",
    documents: [documentRecord("leave-policy-pdf", "Leave_Policy.pdf")],
  },
  {
    id: "attendance-policy",
    title: "Attendance Policy",
    description:
      "Employee attendance requirements, punctuality and attendance-related procedures.",
    documents: [
      documentRecord("attendance-policy-pdf", "Attendance_Policy.pdf"),
    ],
  },
  {
    id: "it-information-security-policy",
    title: "IT and Information Security Policy",
    description:
      "Guidelines for responsible use of company systems, information and digital resources.",
    documents: [
      documentRecord(
        "it-information-security-policy-pdf",
        "IT_and_Information_Security_Policy.pdf",
      ),
    ],
  },
];
