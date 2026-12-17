const API_TASKS = [
  {
    title: "Choose the Right Request",
    level: "Beginner",
    category: "HTTP Methods",
    question:
      "Which HTTP method is commonly used to retrieve a resource without changing it?",
    options: ["POST", "GET", "PATCH", "DELETE"],
    answer: 1,
    explanation: "GET is used to retrieve a representation of a resource.",
    feedback: {
      employeeName: "John Doe",
      employeeId: "ZeAI001",
      status: "Reviewed",
      reviewer: "Maya Chen",
      submittedOn: "2026-11-01",
      score: 4,
      scoreOutOf: 5,
      scorePercent: 80,
      title: "Detailed Feedback - Choose the Right Request",
      message:
        "You demonstrated a strong understanding of the leadership concepts and effectively applied them throughout the programme. Your ability to communicate clearly, take initiative and collaborate with others was commendable. Continue focusing on strategic decision-making and proactively handling challenging situations to improve further.",
    },
  },
  {
    title: "Validate Response Body",
    level: "Intermediate",
    category: "API Validation",
    type: "written",
    question:
      "Imagine you are testing an employee management API that retrieves employee details based on an Employee ID. After sending a GET request, you receive a JSON response. How would you validate that the response contains the expected fields, accurate values and the correct structure? Identify any missing, incorrect or unexpected data.",
    description:
      "Validate the employee API response in Postman. Inspect the required attributes, data types, values and structure, then document the checks performed and any discrepancies.",
    expectedOutcomes: [
      "Validate the response body and expected data structure.",
      "Identify missing fields, incorrect values or data type mismatches, if any.",
      "Submit screenshots and a concise validation report with test results.",
    ],
    responsePlaceholder:
      "Describe the validation performed, findings and completed task...",
    sampleResponse:
      "Validated the employee API response in Postman. Verified required fields, data types, field values and JSON structure. All expected fields were present and correctly formatted. No discrepancies were identified during validation.",
    supportingDocumentPlaceholder:
      "Paste your document link or upload supporting file...",
    sampleSupportingDocument:
      "https://company.sharepoint.com/sites/API-Testing/Response-Validation-Report",
    feedback: {
      employeeName: "John Doe",
      employeeId: "ZeAI001",
      status: "Reviewed",
      reviewer: "Maya Chen",
      submittedOn: "2026-11-01",
      score: 4,
      scoreOutOf: 5,
      scorePercent: 80,
      title: "Detailed Feedback - Validate Response Body",
      message:
        "You demonstrated a strong understanding of the leadership concepts and effectively applied them throughout the programme. Your ability to communicate clearly, take initiative and collaborate with others was commendable. Continue focusing on strategic decision-making and proactively handling challenging situations to improve further.",
    },
  },
  {
    title: "Test an Error Response",
    level: "Intermediate",
    category: "Negative Testing",
    question: "Which case is useful for checking an API validation error?",
    options: [
      "Send a valid request with every optional field",
      "Send a request with a required field missing",
      "Repeat a successful request once",
      "Open the endpoint in a new browser tab",
    ],
    answer: 1,
    explanation:
      "A missing required field verifies that invalid input is rejected with a useful error response.",
  },
];

const DATA_TASKS = [
  {
    title: "Read a Chart",
    level: "Beginner",
    category: "Data Interpretation",
    question:
      "What should you check first when comparing two values on a chart?",
    options: [
      "The chart title, labels, and units",
      "Only the chart colours",
      "The number of marks on the page",
      "Whether the chart uses a 3D effect",
    ],
    answer: 0,
    explanation:
      "Titles, labels, and units clarify what the values represent and make comparisons meaningful.",
  },
  {
    title: "Check the Context",
    level: "Beginner",
    category: "Data Questions",
    question: "A metric changes sharply. What is a useful next question?",
    options: [
      "Can I remove the data point?",
      "What time period and population does this metric cover?",
      "Can I share the chart without a title?",
      "Is the chart visually appealing?",
    ],
    answer: 1,
    explanation:
      "Confirming timeframe and population helps explain what the change means.",
  },
  {
    title: "Share a Finding",
    level: "Intermediate",
    category: "Communication",
    question: "What helps make a data finding useful to colleagues?",
    options: [
      "State the finding, its context, and a limitation",
      "Share a number without explanation",
      "Hide the source and timeframe",
      "Use as many metrics as possible",
    ],
    answer: 0,
    explanation:
      "A clear finding with context and limitations helps others interpret it responsibly.",
  },
];

const SECURITY_TASKS = [
  {
    title: "Spot a Suspicious Message",
    level: "Beginner",
    category: "Phishing Awareness",
    question:
      "An unexpected email asks you to sign in through an unfamiliar link. What should you do?",
    options: [
      "Open the link to check it",
      "Report it through the approved channel and do not enter credentials",
      "Forward it to all colleagues",
      "Reply with your password to verify the sender",
    ],
    answer: 1,
    explanation:
      "Avoid interacting with suspicious links and report the message through your organization’s approved process.",
  },
  {
    title: "Protect Your Account",
    level: "Beginner",
    category: "Account Security",
    question: "Which practice best protects a work account?",
    options: [
      "Reuse a personal password",
      "Share a one-time code with a colleague",
      "Use a unique password and approved multi-factor authentication",
      "Write credentials on a shared desk",
    ],
    answer: 2,
    explanation:
      "Unique credentials and approved multi-factor authentication reduce the risk of account compromise.",
  },
  {
    title: "Report an Incident",
    level: "Intermediate",
    category: "Incident Response",
    question:
      "You accidentally shared a work file with the wrong recipient. What is the best next step?",
    options: [
      "Ignore it if there is no immediate reply",
      "Report it promptly using the approved incident process",
      "Delete the message and tell nobody",
      "Send the file to more people",
    ],
    answer: 1,
    explanation:
      "Prompt reporting helps the right team assess and contain a potential information exposure.",
  },
];

const TRAINING_DETAILS = [
  {
    id: "api-testing",
    title: "API Testing Essentials",
    category: "Software testing",
    level: "Intermediate",
    duration: "4 hours",
    selfPaced: true,
    modules: [
      "HTTP methods and status codes",
      "Validating response bodies",
      "Negative and boundary testing",
    ],
    description:
      "Learn to test REST APIs by completing practical tasks. Each task has a goal and a set of checks to help you build confidence.",
    outcomes: [
      "Design clear API test cases",
      "Validate response status and data",
      "Recognize common API failure scenarios",
    ],
    tasks: API_TASKS,
  },
  {
    id: "leadership-essentials",
    title: "Leadership Essentials",
    category: "People leadership",
    level: "Beginner",
    duration: "3 hours",
    selfPaced: true,
    modules: [
      "Building trust",
      "Setting clear goals",
      "Giving useful feedback",
    ],
    description:
      "Develop practical habits for supporting a team, communicating expectations, and helping colleagues grow.",
    outcomes: [
      "Set clear team expectations",
      "Give constructive feedback",
      "Support inclusive collaboration",
    ],
    tasks: [
      {
        title: "Set a Clear Goal",
        level: "Beginner",
        category: "Goal Setting",
        question: "Which goal is easiest for a team to act on?",
        options: [
          "A broad goal with no date",
          "A specific outcome with a clear measure and timeframe",
          "A goal known only to the manager",
          "Several unrelated goals at once",
        ],
        answer: 1,
        explanation:
          "A specific, measurable outcome and timeframe make expectations clear.",
      },
      {
        title: "Give Actionable Feedback",
        level: "Intermediate",
        category: "Communication",
        question: "What makes feedback most actionable?",
        options: [
          "It describes a specific behavior and its impact",
          "It compares the person with a teammate",
          "It is saved until the annual review",
          "It focuses on personality",
        ],
        answer: 0,
        explanation:
          "Specific observations and impact help a colleague understand what to continue or change.",
      },
      {
        title: "Listen to Understand",
        level: "Beginner",
        category: "Coaching",
        question:
          "What is a useful first step when a teammate raises a concern?",
        options: [
          "Interrupt with a solution",
          "Ask open questions and listen",
          "Change the subject",
          "Assume the concern is resolved",
        ],
        answer: 1,
        explanation:
          "Open questions help you understand the situation before agreeing on next steps.",
      },
    ],
  },
  {
    id: "data-literacy",
    title: "Data Literacy at Work",
    category: "Data skills",
    level: "Beginner",
    duration: "2 hours",
    selfPaced: true,
    modules: ["Reading a chart", "Asking data questions", "Sharing findings"],
    description:
      "Build confidence in reading everyday business data and communicating findings clearly.",
    outcomes: [
      "Interpret common charts",
      "Ask useful follow-up questions",
      "Explain a finding with context",
    ],
    tasks: DATA_TASKS,
  },
  {
    id: "workplace-security",
    title: "Workplace Security Basics",
    category: "Information security",
    level: "Beginner",
    duration: "90 minutes",
    selfPaced: true,
    modules: [
      "Protecting accounts",
      "Recognizing suspicious messages",
      "Reporting an incident",
    ],
    description:
      "Learn everyday steps for protecting work accounts, devices, and company information.",
    outcomes: [
      "Spot common phishing signals",
      "Use safer account practices",
      "Report suspicious activity",
    ],
    tasks: SECURITY_TASKS,
  },
];

const [API_DETAILS, LEADERSHIP_DETAILS, DATA_DETAILS, SECURITY_DETAILS] =
  TRAINING_DETAILS;

const API_SCREEN_DETAILS = {
  detailTaskCount: 6,
  description:
    "Learn to test REST APIs by completing practical tasks. Each task has a goal and a deliverable that a reviewer checks before you move on.",
  outcomes: [
    "Send and validate API requests using Postman",
    "Write test scripts to check status codes and response data",
    "Report API defects with clear evidence",
  ],
  modules: [
    "Send your first GET and POST requests",
    "Validate status codes and response body",
    "Write automated test scripts",
  ],
  remainingModulesNote:
    "The remaining three modules cover collaboration, inclusion, and action planning.",
  programmeTasks: [
    { title: "Send your first GET and POST requests", status: "Completed" },
    { title: "Validate status codes and response body", status: "Completed" },
    { title: "Write automated test scripts", status: "In Progress" },
  ],
  studyMaterials: [
    { type: "PDF", title: "API Testing Guide", action: "View" },
    {
      type: "LINK",
      title: "Postman Learning Resources",
      action: "Open",
    },
  ],
};

const RAW_TRAINING_PROGRAMS = [
  {
    ...API_DETAILS,
    ...API_SCREEN_DETAILS,
    id: "api-testing",
    title: "API Testing Essentials",
    category: "Software testing",
    level: "Intermediate",
    duration: "4 hours",
    itemCount: 6,
    itemUnit: "modules",
  },
  {
    ...DATA_DETAILS,
    id: "data-analytics-excel",
    title: "Data Analytics with Excel",
    category: "Data skills",
    level: "Beginner",
    duration: "5 hours",
    itemCount: 8,
    itemUnit: "lessons",
  },
  {
    ...LEADERSHIP_DETAILS,
    id: "effective-communication",
    title: "Effective Communication",
    category: "Communication",
    level: "Intermediate",
    duration: "3 hours",
    itemCount: 5,
    itemUnit: "lessons",
  },
  {
    ...LEADERSHIP_DETAILS,
    id: "project-management",
    title: "Project Management Fundamentals",
    category: "Project delivery",
    level: "Intermediate",
    duration: "6 hours",
    itemCount: 7,
    itemUnit: "modules",
  },
  {
    ...SECURITY_DETAILS,
    id: "cybersecurity-awareness",
    title: "Cybersecurity Awareness",
    category: "Security essentials",
    level: "Beginner",
    duration: "2 hours",
    itemCount: 4,
    itemUnit: "modules",
  },
  {
    ...DATA_DETAILS,
    id: "advanced-excel-finance",
    title: "Advanced Excel for Finance",
    category: "Financial modelling",
    level: "Intermediate",
    duration: "7 hours",
    itemCount: 9,
    itemUnit: "lessons",
  },
  {
    ...LEADERSHIP_DETAILS,
    id: "design-thinking",
    title: "Design Thinking Workshop",
    category: "Innovation",
    level: "Beginner",
    duration: "4 hours",
    itemCount: 3,
    itemUnit: "sessions",
  },
  {
    ...LEADERSHIP_DETAILS,
    id: "business-writing",
    title: "Business Writing Skills",
    category: "Writing",
    level: "Intermediate",
    duration: "3 hours",
    itemCount: 5,
    itemUnit: "lessons",
  },
  {
    ...API_DETAILS,
    id: "cloud-fundamentals",
    title: "Cloud Fundamentals",
    category: "Cloud computing",
    level: "Beginner",
    duration: "6 hours",
    itemCount: 8,
    itemUnit: "modules",
  },
  {
    ...LEADERSHIP_DETAILS,
    id: "difficult-conversations",
    title: "Managing Difficult Conversations",
    category: "People leadership",
    level: "Intermediate",
    duration: "3 hours",
    itemCount: 4,
    itemUnit: "lessons",
  },
];

// Every task uses the written-response view (question, description, expected
// outcome, your understanding, supporting link). Tasks that were authored as
// multiple choice are converted here; fields already set on a task are kept.
function toWrittenTask(task) {
  if (task.type === "written") return task;
  const { options, answer, explanation, ...rest } = task;
  return {
    ...rest,
    type: "written",
    question: `${task.question} Explain your answer with a short example.`,
    description:
      "Write a short response in your own words. Support it with an example from your work or a relevant document or link.",
    expectedOutcomes: [
      explanation,
      "Give a short example showing how you would apply it.",
      "Attach a supporting document or link, if relevant.",
    ],
    responsePlaceholder: "Describe your answer and reasoning...",
    supportingDocumentPlaceholder:
      "Paste your document link or upload supporting file...",
    sampleResponse: `${explanation} I would apply this by checking it against a real example from my work before moving on.`,
    sampleSupportingDocument: "",
  };
}

export const MOCK_TRAINING_PROGRAMS = RAW_TRAINING_PROGRAMS.map((program) => ({
  ...program,
  tasks: program.tasks.map(toWrittenTask),
}));

const TEAM_TRAINING_SEEDS = [
  { employeeName: "Aarav Menon", employeeId: "ZeAI013", taskOffset: 1, feedbackStatus: "Pending", submittedOn: "2026-11-01" },
  { employeeName: "Priya Nair", employeeId: "ZeAI014", taskOffset: 0, feedbackStatus: "Reviewed", submittedOn: "2026-11-01" },
  { employeeName: "Karthik Raman", employeeId: "ZeAI015", taskOffset: 0, feedbackStatus: "Pending", submittedOn: "2026-11-02" },
  { employeeName: "Divya Lakshmi", employeeId: "ZeAI016", taskOffset: 2, feedbackStatus: "Reviewed", submittedOn: "2026-11-02" },
  { employeeName: "Sanjay Kumar", employeeId: "ZeAI017", taskOffset: 2, feedbackStatus: "Pending", submittedOn: "2026-11-03" },
  { employeeName: "Meera Iyer", employeeId: "ZeAI018", taskOffset: 2, feedbackStatus: "Reviewed", submittedOn: "2026-11-03" },
  { employeeName: "Kanishka Sharma", employeeId: "ZeAI019", taskOffset: 0, feedbackStatus: "Pending", submittedOn: "2026-11-04" },
  { employeeName: "Vikram Singh", employeeId: "ZeAI020", taskOffset: 0, feedbackStatus: "Pending", submittedOn: "2026-11-04" },
  { employeeName: "Ananya Das", employeeId: "ZeAI021", taskOffset: 0, feedbackStatus: "Pending", submittedOn: "2026-11-05" },
  { employeeName: "Harini Sundar", employeeId: "ZeAI022", taskOffset: 2, feedbackStatus: "Submitted", submittedOn: "2026-11-06" },
  { employeeName: "Rohan Mehta", employeeId: "ZeAI023", taskOffset: 1, feedbackStatus: "Reviewed", submittedOn: "2026-11-05" },
  { employeeName: "Sneha Kulkarni", employeeId: "ZeAI024", taskOffset: 0, feedbackStatus: "Submitted", submittedOn: "2026-11-06" },
];

export function getTeamTrainingTasksForProgram(program) {
  const tasks = program?.tasks ?? [];
  return TEAM_TRAINING_SEEDS.map((seed, index) => {
    const taskIndex = tasks.length ? seed.taskOffset % tasks.length : 0;
    const baseTask = tasks[taskIndex] ?? API_TASKS[1];
    const isReviewed = seed.feedbackStatus === "Reviewed";
    return {
      id: `${program.id}-${seed.employeeId.toLowerCase()}`,
      programId: program.id,
      employeeName: seed.employeeName,
      employeeId: seed.employeeId,
      taskIndex,
      taskTotal: program.detailTaskCount ?? Math.max(tasks.length, 3),
      taskTitle: baseTask.title,
      task: baseTask,
      submission: {
        response: baseTask.sampleResponse ?? "",
        supportingDocument: baseTask.sampleSupportingDocument ?? "",
      },
      submittedOn: seed.submittedOn,
      feedbackStatus: seed.feedbackStatus,
      feedback: isReviewed
        ? {
            employeeName: seed.employeeName,
            employeeId: seed.employeeId,
            status: "Reviewed",
            reviewer: "Maya Chen - ZeAI002",
            submittedOn: seed.submittedOn,
            score: 4,
            scoreOutOf: 5,
            scorePercent: 80,
            title: `Detailed Feedback - ${baseTask.title}`,
            message:
              index % 2 === 0
                ? "You demonstrated a strong understanding of the concepts and effectively applied them throughout the programme. Continue focusing on thorough validation and clarity."
                : "Good practical structure and clear reasoning across the submitted checks. Keep documenting edge cases concisely.",
          }
        : null,
    };
  });
}
