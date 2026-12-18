import { useState } from "react";
import { ArrowLeftIcon } from "@/assets/icons";
import { DEMO_ROLE_WORK_INFO } from "@/features/authentication/config/demoRoles";
import { useAppSelector } from "@/hooks/useAppSelector";
import { MOCK_SALARY_SLIP_DETAILS } from "../services/mockPayrollData";
import {
  amountInWords,
  formatCurrency,
  sanitizeAmountInput,
  sumAmounts,
  toAmount,
} from "../utils/payrollUtils";

/**
 * Salary slip.
 * - view mode (default): read-only statement for "My Payroll" or a team member.
 * - edit mode: HR edits the amounts, bank name and paid days, then Apply / Cancel.
 *
 * `details` is optional: without it the slip shows the signed-in user's own statement.
 */
export default function SalarySlipDetailsPage({
  slip,
  details: providedDetails,
  mode = "view",
  onBack,
  onApply,
}) {
  const user = useAppSelector((state) => state.auth.session.user);
  const work = DEMO_ROLE_WORK_INFO[user.role];
  // Roles with their own work info (HR Executive) see their own identity on the slip.
  const ownDetails = work
    ? {
        ...MOCK_SALARY_SLIP_DETAILS,
        employeeName: user.name,
        employeeId: user.id,
        email: user.email,
        domain: work.domain,
        role: work.designation,
      }
    : MOCK_SALARY_SLIP_DETAILS;
  const details = providedDetails ?? ownDetails;
  const isEditing = mode === "edit";

  const [draft, setDraft] = useState(() => ({
    earnings: details.earnings.map((item) => String(item.amount)),
    deductions: details.deductions.map((item) => String(item.amount)),
    bankName: details.bankName,
    daysPaid: String(details.daysPaid),
  }));
  const [submitted, setSubmitted] = useState(false);

  const earnings = details.earnings.map((item, index) => ({
    ...item,
    amount: isEditing ? toAmount(draft.earnings[index]) : item.amount,
  }));
  const deductions = details.deductions.map((item, index) => ({
    ...item,
    amount: isEditing ? toAmount(draft.deductions[index]) : item.amount,
  }));
  const totalEarnings = sumAmounts(earnings);
  const totalDeductions = sumAmounts(deductions);
  const netPay = Math.round((totalEarnings - totalDeductions) * 100) / 100;

  const maxDays = details.totalDays ?? 31;
  const errors = {};
  if (isEditing) {
    if (!draft.bankName.trim()) errors.bankName = "Enter the bank name.";
    const days = Number(draft.daysPaid);
    if (draft.daysPaid === "" || !Number.isInteger(days) || days < 0 || days > maxDays) {
      errors.daysPaid = `Enter whole days between 0 and ${maxDays}.`;
    }
    if (totalDeductions > totalEarnings) {
      errors.netPay = "Total deductions cannot exceed total earnings.";
    }
  }
  const hasErrors = Object.keys(errors).length > 0;

  function updateAmount(group, index, value) {
    setDraft((current) => ({
      ...current,
      [group]: current[group].map((amount, i) =>
        i === index ? sanitizeAmountInput(value) : amount,
      ),
    }));
  }

  function handleApply() {
    setSubmitted(true);
    if (hasErrors) return;
    onApply?.({
      earnings,
      deductions,
      bankName: draft.bankName.trim(),
      daysPaid: Number(draft.daysPaid),
    });
  }

  function renderRows(items, group) {
    return items.map((item, index) => (
      <div className="salary-statement__row" key={item.key ?? item.label}>
        {isEditing ? (
          <label htmlFor={`${group}-${index}`}>{item.label}</label>
        ) : (
          <span>{item.label}</span>
        )}
        {isEditing ? (
          <span className="salary-statement__amount-input">
            <span aria-hidden="true">₹</span>
            <input
              id={`${group}-${index}`}
              type="text"
              inputMode="decimal"
              value={draft[group][index]}
              onChange={(event) => updateAmount(group, index, event.target.value)}
              onBlur={() => updateAmount(group, index, String(toAmount(draft[group][index])))}
            />
          </span>
        ) : (
          <span>{formatCurrency(item.amount)}</span>
        )}
      </div>
    ));
  }

  return (
    <div className="payroll-page payroll-slip-page">
      <header className="payroll-page__header">
        <button
          type="button"
          className="payroll-page__back"
          onClick={onBack}
          aria-label="Back to payroll"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>Salary Slip</h1>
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
                <dt>
                  {isEditing ? (
                    <label htmlFor="slip-days-paid">Total days / Paid</label>
                  ) : (
                    "Total days / Paid"
                  )}
                </dt>
                <dd>
                  {isEditing ? (
                    <input
                      id="slip-days-paid"
                      className="salary-statement__input"
                      type="text"
                      inputMode="numeric"
                      value={draft.daysPaid}
                      aria-invalid={submitted && errors.daysPaid ? "true" : undefined}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          daysPaid: event.target.value.replace(/\D/g, "").slice(0, 2),
                        }))
                      }
                    />
                  ) : (
                    details.daysPaid
                  )}
                  {isEditing && submitted && errors.daysPaid && (
                    <small className="salary-statement__error" role="alert">
                      {errors.daysPaid}
                    </small>
                  )}
                </dd>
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
                <dt>
                  {isEditing ? (
                    <label htmlFor="slip-bank-name">Bank Name</label>
                  ) : (
                    "Bank Name"
                  )}
                </dt>
                <dd>
                  {isEditing ? (
                    <input
                      id="slip-bank-name"
                      className="salary-statement__input"
                      type="text"
                      value={draft.bankName}
                      aria-invalid={submitted && errors.bankName ? "true" : undefined}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          bankName: event.target.value,
                        }))
                      }
                    />
                  ) : (
                    details.bankName
                  )}
                  {isEditing && submitted && errors.bankName && (
                    <small className="salary-statement__error" role="alert">
                      {errors.bankName}
                    </small>
                  )}
                </dd>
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
              {renderRows(earnings, "earnings")}
              <div className="salary-statement__total">
                <strong>Total earnings</strong>
                <strong>{formatCurrency(totalEarnings)}</strong>
              </div>
            </section>

            <section className="salary-statement__table">
              <header>
                <h3>Deductions</h3>
                <strong>Amount (₹)</strong>
              </header>
              {renderRows(deductions, "deductions")}
              <div className="salary-statement__total">
                <strong>Total deductions</strong>
                <strong>{formatCurrency(totalDeductions)}</strong>
              </div>
            </section>
          </div>

          <section className="salary-statement__net-pay">
            <div>
              <h3>Net Pay</h3>
              <p>{amountInWords(netPay)}</p>
              {isEditing && submitted && errors.netPay && (
                <small className="salary-statement__error" role="alert">
                  {errors.netPay}
                </small>
              )}
            </div>
            <strong>{formatCurrency(netPay)}</strong>
          </section>

          <p className="salary-statement__notice">
            This salary statement is confidential and provided for viewing in
            the employee portal.
          </p>
        </div>
      </article>

      {isEditing && (
        <div className="payroll-form-actions">
          <button
            type="button"
            className="payroll-btn payroll-btn--secondary"
            onClick={onBack}
          >
            Cancel
          </button>
          <button
            type="button"
            className="payroll-btn payroll-btn--primary"
            onClick={handleApply}
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
