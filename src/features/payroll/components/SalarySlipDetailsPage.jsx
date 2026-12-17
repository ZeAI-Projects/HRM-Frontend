import { useEffect, useState } from "react";
import { ArrowLeftIcon, CheckIcon, CloseIcon } from "@/assets/icons";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { MOCK_SALARY_SLIP_DETAILS } from "../services/mockPayrollData";

function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SalarySlipDetailsPage({ slip, onBack }) {
  const user = useCurrentUser();
  const isTeamLead = user.demoRole === "team-lead";
  const details = isTeamLead
    ? {
        ...MOCK_SALARY_SLIP_DETAILS,
        employeeName: user.name,
        employeeId: user.id,
        email: user.email,
        role: user.role,
      }
    : MOCK_SALARY_SLIP_DETAILS;
  const [mailSent, setMailSent] = useState(false);

  useEffect(() => {
    if (!mailSent) return undefined;
    const timeoutId = window.setTimeout(() => setMailSent(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [mailSent]);

  return (
    <div className="payroll-page payroll-slip-page">
      <header className="payroll-page__header">
        <button
          type="button"
          className="payroll-page__back"
          onClick={onBack}
          aria-label="Back to salary slips"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>Salary Slip</h1>
          <p>Payment date {slip.paymentDateLong}</p>
        </div>
        <button
          type="button"
          className="payroll-slip-page__download"
          aria-label="Send salary slip to my email"
          title="Send salary slip to my email"
          onClick={() => setMailSent(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 4v10m0 0-4-4m4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      <article className="salary-statement">
        <header className="salary-statement__header">
          <div>
            <h2>{details.companyName}</h2>
            <p>Monthly salary statement</p>
          </div>
          <div className="salary-statement__period">
            <span>Salary Period</span>
            <strong>{slip.month}</strong>
          </div>
        </header>

        <div className="salary-statement__body">
          <section className="salary-statement__employee">
            <h3>Employee Details</h3>
            <dl>
              <div>
                <dt>Employee name</dt>
                <dd>{details.employeeName}</dd>
              </div>
              <div>
                <dt>Employee ID</dt>
                <dd>{details.employeeId}</dd>
              </div>
              <div>
                <dt>Employee Email</dt>
                <dd>{details.email}</dd>
              </div>
              <div>
                <dt>DOJ</dt>
                <dd>{details.joiningDate}</dd>
              </div>
              <div>
                <dt>Total days / Paid</dt>
                <dd>{details.daysPaid}</dd>
              </div>
              <div>
                <dt>Domain</dt>
                <dd>{details.domain}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{details.role}</dd>
              </div>
              <div>
                <dt>Bank Name</dt>
                <dd>{details.bankName}</dd>
              </div>
              <div>
                <dt>Pay date</dt>
                <dd>{slip.payDate}</dd>
              </div>
            </dl>
          </section>

          <div className="salary-statement__columns">
            <section className="salary-statement__table">
              <header>
                <h3>Earnings</h3>
                <strong>Amount (₹)</strong>
              </header>
              {details.earnings.map((item) => (
                <div className="salary-statement__row" key={item.label}>
                  <span>{item.label}</span>
                  <span>{formatCurrency(item.amount)}</span>
                </div>
              ))}
              <div className="salary-statement__total">
                <strong>Total earnings</strong>
                <strong>{formatCurrency(details.totalEarnings)}</strong>
              </div>
            </section>

            <section className="salary-statement__table">
              <header>
                <h3>Deductions</h3>
                <strong>Amount (₹)</strong>
              </header>
              {details.deductions.map((item) => (
                <div className="salary-statement__row" key={item.label}>
                  <span>{item.label}</span>
                  <span>{formatCurrency(item.amount)}</span>
                </div>
              ))}
              <div className="salary-statement__total">
                <strong>Total deductions</strong>
                <strong>{formatCurrency(details.totalDeductions)}</strong>
              </div>
            </section>
          </div>

          <section className="salary-statement__net-pay">
            <div>
              <h3>Net Pay</h3>
              <p>{details.netPayWords}</p>
            </div>
            <strong>{formatCurrency(details.netPay)}</strong>
          </section>

          <p className="salary-statement__notice">
            This salary statement is confidential and provided for viewing in
            the employee portal.
          </p>
        </div>
      </article>
      {mailSent && (
        <div className="payroll-toast" role="status" aria-live="polite">
          <span className="payroll-toast__icon" aria-hidden="true">
            <CheckIcon width={12} height={12} />
          </span>
          <span className="payroll-toast__content">
            <span className="payroll-toast__title">Success</span>
            <span className="payroll-toast__message">Mail sent successfully.</span>
          </span>
          <button
            type="button"
            className="payroll-toast__dismiss"
            aria-label="Dismiss mail confirmation"
            onClick={() => setMailSent(false)}
          >
            <CloseIcon width={12} height={12} />
          </button>
        </div>
      )}
    </div>
  );
}
