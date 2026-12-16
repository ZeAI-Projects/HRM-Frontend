import { ArrowLeftIcon } from "@/assets/icons";
import { DEMO_ROLE_WORK_INFO } from "@/features/authentication/config/demoRoles";
import { useAppSelector } from "@/hooks/useAppSelector";
import { MOCK_SALARY_SLIP_DETAILS } from "../services/mockPayrollData";

function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SalarySlipDetailsPage({ slip, onBack }) {
  const user = useAppSelector((state) => state.auth.session.user);
  const work = DEMO_ROLE_WORK_INFO[user.role];
  // Roles with their own work info (HR Executive) see their own identity on the slip.
  const details = work
    ? {
        ...MOCK_SALARY_SLIP_DETAILS,
        employeeName: user.name,
        employeeId: user.id,
        email: user.email,
        domain: work.domain,
        role: work.designation,
      }
    : MOCK_SALARY_SLIP_DETAILS;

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
          aria-label="Print or save salary slip as PDF"
          title="Print or save salary slip as PDF"
          onClick={() => window.print()}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M5 17v3h14v-3"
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
    </div>
  );
}
