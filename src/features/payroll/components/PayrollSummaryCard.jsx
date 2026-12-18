export default function PayrollSummaryCard({ icon, label, value, caption }) {
  const iconContent = {
    slips: (
      <>
        <path
          d="M7 3.75h7.5L19 8.25v12A1.75 1.75 0 0 1 17.25 22h-10A1.75 1.75 0 0 1 5.5 20.25V5.5A1.75 1.75 0 0 1 7.25 3.75Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 4v4.5H19M8.5 12h7M8.5 15.5h7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
    latest: (
      <>
        <rect
          x="4"
          y="5"
          width="16"
          height="15"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M8 3.5v3M16 3.5v3M4 9.5h16M8 13h3M8 16h6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
    next: (
      <>
        <circle
          cx="12"
          cy="12"
          r="8.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M12 7v5l3.25 2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
    team: (
      <>
        <circle
          cx="9"
          cy="8.5"
          r="3.25"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M3.5 19.5c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5M15.5 5.6a3.25 3.25 0 0 1 0 5.8M17.5 14.9c1.7.6 2.8 2.1 3 4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
    gross: (
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    deductions: (
      <>
        <rect
          x="4"
          y="5"
          width="16"
          height="15"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M8 3.5v3M16 3.5v3M4 9.5h16M8 13h3M8 16h6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
    net: (
      <>
        <circle
          cx="12"
          cy="12"
          r="8.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M12 7v5l3.25 2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  }[icon];

  return (
    <article className={`payroll-summary payroll-summary--${icon}`}>
      <span className="payroll-summary__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          {iconContent}
        </svg>
      </span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        {caption && <small>{caption}</small>}
      </div>
    </article>
  );
}
