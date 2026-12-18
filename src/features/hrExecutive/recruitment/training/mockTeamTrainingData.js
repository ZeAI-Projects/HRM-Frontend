import { pageRecords } from "@/features/hrExecutive/recruitment/hrPaging";

/**
 * Mock data for the HR Executive "Team Training" status view: every employee's task and
 * feedback status for one programme. Rows are generated per programme (deterministic).
 */
const EMPLOYEES = [
  ["Aarav Menon", "Maya Chen", "ZeAI002"],
  ["Priya Nair", "Noah Patel", "ZeAI201"],
  ["Karthik Raman", "Ava Kim", "ZeAI202"],
  ["Divya Lakshmi", "Liam Carter", "ZeAI203"],
  ["Sanjay Kumar", "Sophia Reed", "ZeAI204"],
  ["Meera Iyer", "Ethan Brooks", "ZeAI205"],
  ["Kanishka Sharma", "Isabella Rossi", "ZeAI206"],
  ["Vikram Singh", "Arjun Mehta", "ZeAI207"],
  ["Ananya Das", "Olivia Turner", "ZeAI208"],
  ["Harini Sundar", "Lucas Bennett", "ZeAI209"],
];
const STATUS_CYCLE = ["Pending", "Reviewed", "Pending", "Reviewed", "Pending", "Reviewed", "Pending", "Pending", "Pending", "Submitted"];
const SCORES = [4, 5, 3, 4, 5];
const MESSAGE =
  "You demonstrated a strong understanding of the concepts and effectively applied them throughout the programme. Your ability to communicate clearly, take initiative and collaborate with others was commendable. Continue focusing on strategic decision-making and proactively handling challenging situations to improve further.";

export const FEEDBACK_STATUSES = ["Pending", "Submitted", "Reviewed"];

export function buildTeamTrainingRows(program, count = 90) {
  const tasks = program.tasks?.length ? program.tasks : [{ title: program.title }];
  return Array.from({ length: count }, (_, i) => {
    const [employeeName, reportsTo, reviewerId] = EMPLOYEES[i % EMPLOYEES.length];
    const task = tasks[i % tasks.length];
    const status = STATUS_CYCLE[i % STATUS_CYCLE.length];
    const score = SCORES[i % SCORES.length];
    return {
      id: `${program.id}-team-${i + 1}`,
      employeeName,
      employeeId: `ZeAI${String(13 + i).padStart(3, "0")}`,
      task: task.title,
      reportsTo,
      status,
      submittedOn: `2026-11-0${(i % 6) + 1}`,
      feedback:
        status === "Reviewed"
          ? {
              reviewer: `${reportsTo} - ${reviewerId}`,
              score,
              scoreOutOf: 5,
              scorePercent: score * 20,
              title: `Detailed Feedback - ${task.title}`,
              message: MESSAGE,
            }
          : null,
    };
  });
}

/** Returns a `{ items, total }` fetcher compatible with usePagedList. */
export function createTeamTrainingFetcher(rows) {
  return async (params) =>
    pageRecords(rows, params, {
      searchKeys: ["employeeName", "employeeId", "task"],
      dateKey: "submittedOn",
    });
}
