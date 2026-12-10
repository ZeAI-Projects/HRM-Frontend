export default function HolidayCard({ holiday }) {
  const weekday =
    holiday.weekday ??
    new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(`${holiday.date}T00:00:00Z`));
  const typeClass = holiday.type.startsWith("Public")
    ? "holiday-card__type--public"
    : "holiday-card__type--optional";

  return (
    <article className="holiday-card">
      <div className="holiday-card__date">
        <span>{holiday.monthLabel}</span>
        <strong>{holiday.day}</strong>
      </div>
      <div className="holiday-card__details">
        <h4>{holiday.name}</h4>
        <p>{weekday}</p>
      </div>
      <span className={`holiday-card__type ${typeClass}`}>
        <span aria-hidden="true" />
        {holiday.type}
      </span>
    </article>
  );
}
