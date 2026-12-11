const CURRENT_YEAR = new Date().getFullYear();

export const HOLIDAY_YEARS = Array.from(
  { length: 4 },
  (_, index) => CURRENT_YEAR - index,
);

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function createHolidayCalendar(year, holidays) {
  const months = MONTH_NAMES.map((name, monthIndex) => {
    const monthHolidays = holidays
      .filter((holiday) => holiday.date.startsWith(`${year}-${String(monthIndex + 1).padStart(2, "0")}`))
      .map(({ date, name: holidayName }) => {
        const dateObject = new Date(`${date}T00:00:00Z`);
        const day = dateObject.getUTCDate();

        return {
          id: `${holidayName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${year}`,
          monthLabel: name.slice(0, 3).toUpperCase(),
          day: String(day),
          date,
          name: holidayName,
          weekday: new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            timeZone: "UTC",
          }).format(dateObject),
          type: "Public",
        };
      });

    return {
      name,
      holidayCount: monthHolidays.length,
      rows: monthHolidays.length ? [monthHolidays] : [],
    };
  }).filter((month) => month.holidayCount > 0);

  return {
    year,
    summaryLabel: `Showing ${holidays.length}/${holidays.length} holidays · scroll to view more months`,
    publicHolidays: holidays.length,
    optionalHolidays: 0,
    months,
  };
}

export const MOCK_HOLIDAY_CALENDARS = {
  2026: {
    year: 2026,
    summaryLabel: "Showing 12/12 holidays · scroll to view more months",
    publicHolidays: 12,
    optionalHolidays: 0,
    months: [
      {
        name: "January",
        holidayCount: 2,
        rows: [
          [
            {
              id: "new-years-day",
              monthLabel: "JAN",
              day: "1",
              name: "New Year's Day",
              weekday: "Thursday",
              type: "Public",
            },
            {
              id: "pongal-2026",
              monthLabel: "JAN",
              day: "15",
              name: "Pongal",
              weekday: "Thursday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "March",
        holidayCount: 1,
        rows: [
          [
            {
              id: "ramzan-2026",
              monthLabel: "Mar",
              day: "21",
              name: "Ramzan (Eid-ul-Fitr)",
              weekday: "Saturday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "April",
        holidayCount: 2,
        rows: [
          [
            {
              id: "good-friday-2026",
              monthLabel: "Apr",
              day: "3",
              name: "Good Friday",
              weekday: "Friday",
              type: "Public",
            },
            {
              id: "tamil-new-year-ambedkar-birthday-2026",
              monthLabel: "Apr",
              day: "14",
              name: "Tamil New Year's Day / Dr. B. R. Ambedkar's Birthday",
              weekday: "Tuesday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "May",
        holidayCount: 1,
        rows: [
          [
            {
              id: "labour-day-2026",
              monthLabel: "May",
              day: "1",
              name: "May Day / Labour Day",
              weekday: "Friday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "August",
        holidayCount: 1,
        rows: [
          [
            {
              id: "independence-day-2026",
              monthLabel: "Aug",
              day: "15",
              name: "Independence Day",
              weekday: "Saturday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "September",
        holidayCount: 1,
        rows: [
          [
            {
              id: "vinayagar-chathurthi-2026",
              monthLabel: "Sep",
              day: "14",
              name: "Vinayagar Chathurthi",
              weekday: "Monday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "October",
        holidayCount: 2,
        rows: [
          [
            {
              id: "gandhi-jayanthi-2026",
              monthLabel: "Oct",
              day: "2",
              name: "Gandhi Jayanthi",
              weekday: "Friday",
              type: "Public",
            },
            {
              id: "ayudha-pooja-2026",
              monthLabel: "Oct",
              day: "19",
              name: "Ayudha Pooja",
              weekday: "Monday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "November",
        holidayCount: 1,
        rows: [
          [
            {
              id: "deepavali-2026",
              monthLabel: "Nov",
              day: "8",
              name: "Deepavali",
              weekday: "Sunday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "December",
        holidayCount: 1,
        rows: [
          [
            {
              id: "christmas-2026",
              monthLabel: "Dec",
              day: "25",
              name: "Christmas",
              weekday: "Friday",
              type: "Public",
            },
          ],
        ],
      },
    ],
  },
  2027: {
    year: 2027,
    summaryLabel: "Showing 12/12 holidays · scroll to view more months",
    publicHolidays: 12,
    optionalHolidays: 0,
    months: [
      {
        name: "January",
        holidayCount: 2,
        rows: [
          [
            {
              id: "new-years-day-2027",
              monthLabel: "JAN",
              day: "1",
              date: "2027-01-01",
              name: "New Year's Day",
              type: "Public",
            },
            {
              id: "pongal-2027",
              monthLabel: "JAN",
              day: "15",
              date: "2027-01-15",
              name: "Pongal",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "March",
        holidayCount: 2,
        rows: [
          [
            {
              id: "ramzan-2027",
              monthLabel: "Mar",
              day: "21",
              date: "2027-03-21",
              name: "Ramzan (Eid-ul-Fitr)",
              type: "Public",
            },
            {
              id: "good-friday-2027",
              monthLabel: "Mar",
              day: "26",
              date: "2027-03-26",
              name: "Good Friday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "April",
        holidayCount: 1,
        rows: [
          [
            {
              id: "tamil-new-year-ambedkar-birthday-2027",
              monthLabel: "Apr",
              day: "14",
              date: "2027-04-14",
              name: "Tamil New Year's Day / Dr. B. R. Ambedkar's Birthday",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "May",
        holidayCount: 1,
        rows: [
          [
            {
              id: "labour-day-2027",
              monthLabel: "May",
              day: "1",
              date: "2027-05-01",
              name: "May Day / Labour Day",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "August",
        holidayCount: 1,
        rows: [
          [
            {
              id: "independence-day-2027",
              monthLabel: "Aug",
              day: "15",
              date: "2027-08-15",
              name: "Independence Day",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "September",
        holidayCount: 1,
        rows: [
          [
            {
              id: "vinayagar-chathurthi-2027",
              monthLabel: "Sep",
              day: "14",
              date: "2027-09-14",
              name: "Vinayagar Chathurthi",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "October",
        holidayCount: 2,
        rows: [
          [
            {
              id: "gandhi-jayanthi-2027",
              monthLabel: "Oct",
              day: "2",
              date: "2027-10-02",
              name: "Gandhi Jayanthi",
              type: "Public",
            },
            {
              id: "ayudha-pooja-2027",
              monthLabel: "Oct",
              day: "19",
              date: "2027-10-19",
              name: "Ayudha Pooja",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "November",
        holidayCount: 1,
        rows: [
          [
            {
              id: "deepavali-2027",
              monthLabel: "Nov",
              day: "8",
              date: "2027-11-08",
              name: "Deepavali",
              type: "Public",
            },
          ],
        ],
      },
      {
        name: "December",
        holidayCount: 1,
        rows: [
          [
            {
              id: "christmas-2027",
              monthLabel: "Dec",
              day: "25",
              date: "2027-12-25",
              name: "Christmas",
              type: "Public",
            },
          ],
        ],
      },
    ],
  },
  2025: createHolidayCalendar(2025, [
    { date: "2025-01-01", name: "New Year's Day" },
    { date: "2025-01-14", name: "Pongal" },
    { date: "2025-03-31", name: "Ramzan (Eid-ul-Fitr)" },
    { date: "2025-04-14", name: "Tamil New Year's Day / Dr. B. R. Ambedkar's Birthday" },
    { date: "2025-04-18", name: "Good Friday" },
    { date: "2025-05-01", name: "May Day / Labour Day" },
    { date: "2025-08-15", name: "Independence Day" },
    { date: "2025-08-27", name: "Vinayagar Chathurthi" },
    { date: "2025-10-02", name: "Gandhi Jayanthi / Ayudha Pooja" },
    { date: "2025-10-20", name: "Deepavali" },
    { date: "2025-12-25", name: "Christmas" },
  ]),
  2024: createHolidayCalendar(2024, [
    { date: "2024-01-01", name: "New Year's Day" },
    { date: "2024-01-15", name: "Pongal" },
    { date: "2024-03-29", name: "Good Friday" },
    { date: "2024-04-11", name: "Ramzan (Eid-ul-Fitr)" },
    { date: "2024-04-14", name: "Tamil New Year's Day / Dr. B. R. Ambedkar's Birthday" },
    { date: "2024-05-01", name: "May Day / Labour Day" },
    { date: "2024-08-15", name: "Independence Day" },
    { date: "2024-09-07", name: "Vinayagar Chathurthi" },
    { date: "2024-10-02", name: "Gandhi Jayanthi" },
    { date: "2024-10-12", name: "Ayudha Pooja" },
    { date: "2024-10-31", name: "Deepavali" },
    { date: "2024-12-25", name: "Christmas" },
  ]),
  2023: createHolidayCalendar(2023, [
    { date: "2023-01-01", name: "New Year's Day" },
    { date: "2023-01-15", name: "Pongal" },
    { date: "2023-03-22", name: "Ramzan (Eid-ul-Fitr)" },
    { date: "2023-04-07", name: "Good Friday" },
    { date: "2023-04-14", name: "Tamil New Year's Day / Dr. B. R. Ambedkar's Birthday" },
    { date: "2023-05-01", name: "May Day / Labour Day" },
    { date: "2023-08-15", name: "Independence Day" },
    { date: "2023-09-19", name: "Vinayagar Chathurthi" },
    { date: "2023-10-02", name: "Gandhi Jayanthi" },
    { date: "2023-10-24", name: "Ayudha Pooja" },
    { date: "2023-11-12", name: "Deepavali" },
    { date: "2023-12-25", name: "Christmas" },
  ]),
};
