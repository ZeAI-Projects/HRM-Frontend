import type { ClockedInStatus } from "@/features/teamLead/types/teamLead.types";

const STATUS_CLASS: Record<ClockedInStatus, string> = {
  Clocked: "tl-clock-pill tl-clock-pill--clocked",
  "Not Yet": "tl-clock-pill tl-clock-pill--not-yet",
  Leave: "tl-clock-pill tl-clock-pill--leave",
};

export function ClockedStatusPill({ status }: { status: ClockedInStatus }) {
  return <span className={STATUS_CLASS[status]}>{status}</span>;
}
