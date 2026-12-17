export function isDatePickerCalendarTarget(
  target: EventTarget | null,
): boolean {
  return (
    target instanceof Element &&
    target.closest(".date-picker-calendar") !== null
  );
}
