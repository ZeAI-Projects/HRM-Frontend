export type ActivityAction = "Clock In" | "Clock Out" | "Break Start" | "Break End";
export type ActivityStatus = "Success" | "Failed";

export interface ActivityRecord {
  id: string;
  /** Local date-time, yyyy-mm-ddThh:mm */
  timestamp: string;
  userName: string;
  userId: string;
  action: ActivityAction;
  status: ActivityStatus;
}

export const ACTIVITY_ACTIONS: ActivityAction[] = [
  "Clock In",
  "Break Start",
  "Break End",
  "Clock Out",
];
export const ACTIVITY_STATUSES: ActivityStatus[] = ["Success", "Failed"];

const USERS = [
  { userName: "Maya Chen", userId: "ZeAI002" },
  { userName: "Ava Kim", userId: "ZeAI022" },
  { userName: "Noah Patel", userId: "ZeAI007" },
];

const [MAYA, AVA, NOAH] = USERS;

/** The first page, as laid out in the design. */
const LEADING_RECORDS: Omit<ActivityRecord, "id">[] = [
  { timestamp: "2026-11-25T09:00", ...MAYA, action: "Clock In", status: "Success" },
  { timestamp: "2026-11-25T09:00", ...AVA, action: "Clock In", status: "Failed" },
  { timestamp: "2026-11-24T12:30", ...MAYA, action: "Break Start", status: "Success" },
  { timestamp: "2026-11-24T13:00", ...MAYA, action: "Break End", status: "Success" },
  { timestamp: "2026-11-24T18:00", ...AVA, action: "Clock Out", status: "Success" },
  { timestamp: "2026-11-24T09:10", ...NOAH, action: "Clock In", status: "Success" },
  { timestamp: "2026-11-24T15:15", ...NOAH, action: "Break Start", status: "Success" },
  { timestamp: "2026-11-24T15:30", ...NOAH, action: "Break End", status: "Success" },
  { timestamp: "2026-11-24T18:05", ...NOAH, action: "Clock Out", status: "Success" },
  { timestamp: "2026-11-23T09:00", ...NOAH, action: "Clock In", status: "Success" },
];

const DAY_PATTERN: Array<{ action: ActivityAction; time: string }> = [
  { action: "Clock In", time: "09:05" },
  { action: "Break Start", time: "13:00" },
  { action: "Break End", time: "13:30" },
  { action: "Clock Out", time: "18:02" },
];

/** Deterministic filler so the grid has 117 records to page through. Replace with the API response. */
function buildActivityRecords(total: number): ActivityRecord[] {
  const generated: Omit<ActivityRecord, "id">[] = [];
  let day = 22; // 22 Nov 2026 and earlier
  let month = 11;
  while (LEADING_RECORDS.length + generated.length < total) {
    for (const user of USERS) {
      for (const step of DAY_PATTERN) {
        if (LEADING_RECORDS.length + generated.length >= total) break;
        const n = generated.length;
        generated.push({
          timestamp: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${step.time}`,
          ...user,
          action: step.action,
          status: n % 19 === 7 ? "Failed" : "Success",
        });
      }
    }
    day -= 1;
    if (day < 1) {
      day = 31;
      month -= 1;
    }
  }
  return [...LEADING_RECORDS, ...generated].map((record, index) => ({
    ...record,
    id: `act-${index + 1}`,
  }));
}

export const ACTIVITY_RECORDS: ActivityRecord[] = buildActivityRecords(117);

export const ACTIVITY_USERS = USERS;
