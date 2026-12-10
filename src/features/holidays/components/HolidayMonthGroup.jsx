import HolidayCard from "./HolidayCard";

export default function HolidayMonthGroup({ month }) {
  return (
    <section className="holiday-month" aria-label={`${month.name} holidays`}>
      <div className="holiday-month__heading">
        <h3>{month.name}</h3>
        <span>{month.holidayCount} holiday</span>
      </div>
      <div className="holiday-month__rows">
        {month.rows.map((row, rowIndex) => (
          <div
            className={`holiday-month__row ${
              row.length > 1 ? "holiday-month__row--split" : ""
            }`}
            key={`${month.name}-${rowIndex}`}
          >
            {row.map((holiday) => (
              <HolidayCard key={holiday.id} holiday={holiday} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
