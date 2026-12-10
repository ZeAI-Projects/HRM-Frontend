export function formatMinutesToHm(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

export function calculateShiftProgress(todayMinutes: number, targetMinutes = 480): {
  percent: number;
  remainingLabel: string;
} {
  const clamped = Math.max(0, Math.min(todayMinutes, targetMinutes));
  const percent = Math.round((clamped / targetMinutes) * 100);
  const remaining = Math.max(0, targetMinutes - todayMinutes);
  return {
    percent,
    remainingLabel: formatMinutesToHm(remaining),
  };
}
