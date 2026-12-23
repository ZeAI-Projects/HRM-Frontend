import { useEffect, useState } from "react";
import { ArrowLeftIcon, CheckIcon, CloseIcon } from "@/assets/icons";
import { HR_ROLE_WORK_INFO } from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { MOCK_SALARY_SLIP_DETAILS } from "../services/mockPayrollData";
import {
  amountInWords,
  formatCurrency as formatAmt,
  sanitizeAmountInput,
  sumAmounts,
  toAmount,
} from "../utils/payrollUtils";

function formatCurrency(amount) {
  return formatAmt(amount);
}

export default function SalarySlipDetailsPage({
  slip,
  details: providedDetails,
  mode = "view",
  isTeamSlip = false,
  recordStatus = "Pending",
  onBack,
  onApply,
  onEdit,
  onApprove,
  onDelete,
}) {
  const user = useCurrentUser();
  const isTeamLead = user.demoRole === "team-lead";
  const hrWork = HR_ROLE_WORK_INFO[user.demoRole];
  const ownDetails = hrWork
    ? {
        ...MOCK_SALARY_SLIP_DETAILS,
        employeeName: user.name,
        employeeId: user.id,
        email: user.email,
        domain: hrWork.domain,
        role: hrWork.designation,
      }
    : isTeamLead
      ? {
          ...MOCK_SALARY_SLIP_DETAILS,
          employeeName: user.name,
          employeeId: user.id,
          email: user.email,
          role: user.role,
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
  const [mailSent, setMailSent] = useState(false);

  useEffect(() => {
    if (!mailSent) return undefined;
    const timeoutId = window.setTimeout(() => setMailSent(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [mailSent]);

  const earnings = details.earnings.map((item, index) => ({
    ...item,
    amount: isEditing ? toAmount(draft.earnings[index]) : item.amount,
  }));
  const deductions = details.deductions.map((item, index) => ({
    ...item,
    amount: isEditing ? toAmount(draft.deductions[index]) : item.amount,
  }));
  const totalEarnings = providedDetails || isEditing ? sumAmounts(earnings) : details.totalEarnings;
  const totalDeductions = providedDetails || isEditing ? sumAmounts(deductions) : details.totalDeductions;
  const netPay =
    providedDetails || isEditing
      ? Math.round((totalEarnings - totalDeductions) * 100) / 100
      : details.netPay;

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
          aria-label="Back to salary slips"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{isEditing ? "Edit Salary Slip" : "Salary Slip"}</h1>
          {slip.paymentDateLong && <p>Payment date {slip.paymentDateLong}</p>}
        </div>
        {isTeamSlip && !isEditing ? (
          <div className="payroll-slip-page__top-actions">
            {onEdit && (
              <button
                type="button"
                className="payroll-btn payroll-btn--secondary"
                disabled={recordStatus !== "Pending"}
                onClick={onEdit}
              >
                Edit
              </button>
            )}
          </div>
        ) : (
          !isEditing && (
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
          )
        )}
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
              <p>{providedDetails || isEditing ? amountInWords(netPay) : details.netPayWords}</p>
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
      {isEditing ? (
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
      ) : (
        isTeamSlip && (
          <div className="payroll-form-actions">
            {onDelete && (
              <button
                type="button"
                className="payroll-btn payroll-btn--danger"
                disabled={recordStatus !== "Pending"}
                onClick={onDelete}
              >
                Delete
              </button>
            )}
            {onApprove && (
              <button
                type="button"
                className="payroll-btn payroll-btn--primary"
                disabled={recordStatus !== "Pending"}
                onClick={onApprove}
              >
                Approve
              </button>
            )}
          </div>
        )
      )}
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
