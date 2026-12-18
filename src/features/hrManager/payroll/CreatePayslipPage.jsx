import { useMemo, useState } from "react";
import DateInput from "@/components/common/DateInput";
import { ArrowLeftIcon } from "@/assets/icons";
import { ChevronDownIcon } from "@/features/recruitment/ijp/components/icons";
import {
  DEDUCTION_COMPONENTS,
  DEFAULT_PAYROLL_PERIOD,
  EARNING_COMPONENTS,
  PAYROLL_EMPLOYEES,
  PAYROLL_PERIODS,
} from "@/features/payroll/services/mockPayrollData";
import {
  daysInPeriod,
  formatRupees,
  lastDayOfPeriod,
  sanitizeAmountInput,
  sumAmounts,
  toAmount,
} from "@/features/payroll/utils/payrollUtils";

const emptyAmounts = (components) =>
  Object.fromEntries(components.map(({ key }) => [key, ""]));

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5 19.5c.6-3.4 3.3-5.2 7-5.2s6.4 1.8 7 5.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Field({ label, required, error, htmlFor, children, className = "" }) {
  return (
    <div className={`payroll-field ${className}`}>
      <label htmlFor={htmlFor}>
        {label}
        {required && (
          <i aria-hidden="true" className="payroll-field__required">
            {" "}
            *
          </i>
        )}
      </label>
      {children}
      {error && (
        <small id={`${htmlFor}-error`} className="payroll-field__error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

function AmountRows({ components, values, onChange, prefix, errors }) {
  return components.map(({ key, label }) => (
    <div className="payroll-create__row" key={key}>
      <label htmlFor={`${prefix}-${key}`}>{label}</label>
      <span
        className={`payroll-create__amount${errors?.[key] ? " has-error" : ""}`}
      >
        <span aria-hidden="true">₹</span>
        <input
          id={`${prefix}-${key}`}
          type="text"
          inputMode="decimal"
          placeholder="0"
          value={values[key]}
          onChange={(event) => onChange(key, sanitizeAmountInput(event.target.value))}
        />
      </span>
    </div>
  ));
}

export default function CreatePayslipPage({ existingRecords, onBack, onCreate }) {
  const [form, setForm] = useState({
    employeeId: "",
    payDate: lastDayOfPeriod(DEFAULT_PAYROLL_PERIOD),
    period: DEFAULT_PAYROLL_PERIOD,
    bankName: "",
    daysPaid: "",
  });
  const [payDateTouched, setPayDateTouched] = useState(false);
  const [earnings, setEarnings] = useState(() => emptyAmounts(EARNING_COMPONENTS));
  const [deductions, setDeductions] = useState(() => emptyAmounts(DEDUCTION_COMPONENTS));
  const [submitted, setSubmitted] = useState(false);

  const employee = PAYROLL_EMPLOYEES.find((item) => item.employeeId === form.employeeId);
  const maxDays = daysInPeriod(form.period);

  // An employee can only have one payslip per salary period.
  const paidForPeriod = useMemo(
    () =>
      new Set(
        existingRecords
          .filter((record) => record.period === form.period)
          .map((record) => record.employeeId),
      ),
    [existingRecords, form.period],
  );

  const totalEarnings = sumAmounts(
    EARNING_COMPONENTS.map(({ key }) => ({ amount: earnings[key] })),
  );
  const totalDeductions = sumAmounts(
    DEDUCTION_COMPONENTS.map(({ key }) => ({ amount: deductions[key] })),
  );
  const netPay = Math.round((totalEarnings - totalDeductions) * 100) / 100;

  const errors = {};
  if (!form.employeeId) errors.employeeId = "Select an employee.";
  else if (paidForPeriod.has(form.employeeId)) {
    errors.employeeId = `A payslip for ${form.period} already exists for this employee.`;
  }
  if (!form.payDate) errors.payDate = "Select the pay date.";
  if (!form.period) errors.period = "Select the salary period.";
  if (!form.bankName.trim()) errors.bankName = "Enter the bank name.";
  if (form.daysPaid !== "") {
    const days = Number(form.daysPaid);
    if (!Number.isInteger(days) || days < 0 || days > maxDays) {
      errors.daysPaid = `Enter whole days between 0 and ${maxDays}.`;
    }
  }
  if (totalEarnings <= 0) errors.amounts = "Enter at least one earning amount.";
  else if (totalDeductions > totalEarnings) {
    errors.amounts = "Total deductions cannot exceed total earnings.";
  }
  const show = (key) => (submitted ? errors[key] : undefined);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function changePeriod(period) {
    setForm((current) => ({
      ...current,
      period,
      // Follow the period until the user picks a pay date themselves.
      payDate: payDateTouched ? current.payDate : lastDayOfPeriod(period),
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;

    onCreate({
      employee,
      period: form.period,
      payDate: form.payDate,
      bankName: form.bankName.trim(),
      payableDays: form.daysPaid === "" ? maxDays : Number(form.daysPaid),
      totalDays: maxDays,
      earnings: EARNING_COMPONENTS.map(({ key, label }) => ({
        key,
        label,
        amount: toAmount(earnings[key]),
      })),
      deductions: DEDUCTION_COMPONENTS.map(({ key, label }) => ({
        key,
        label,
        amount: toAmount(deductions[key]),
      })),
    });
  }

  return (
    <div className="payroll-page payroll-create-page">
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
          <h1>Create Payslip</h1>
        </div>
      </header>

      <form className="payroll-create" onSubmit={handleSubmit} noValidate>
        <div className="payroll-create__card">
          <section aria-labelledby="create-employee-details">
            <h2 id="create-employee-details">Employee Details</h2>
            <div className="payroll-create__grid">
              <Field
                label="Employee Name"
                required
                htmlFor="create-employee"
                error={show("employeeId")}
              >
                <span className="payroll-select payroll-select--icon">
                  <PersonIcon />
                  <select
                    id="create-employee"
                    value={form.employeeId}
                    aria-invalid={show("employeeId") ? "true" : undefined}
                    aria-describedby={show("employeeId") ? "create-employee-error" : undefined}
                    onChange={(event) => update("employeeId", event.target.value)}
                  >
                    <option value="">Select employee</option>
                    {PAYROLL_EMPLOYEES.map((item) => (
                      <option
                        key={item.employeeId}
                        value={item.employeeId}
                        disabled={paidForPeriod.has(item.employeeId)}
                      >
                        {item.employeeName} ({item.employeeId})
                        {paidForPeriod.has(item.employeeId) ? " - payslip exists" : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon />
                </span>
              </Field>

              <Field label="Employee ID" htmlFor="create-employee-id">
                <input
                  id="create-employee-id"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  placeholder="Auto-populated"
                  value={employee?.employeeId ?? ""}
                  className="payroll-input is-readonly"
                />
              </Field>

              <Field label="Pay Date" required htmlFor="create-pay-date" error={show("payDate")}>
                <DateInput
                  id="create-pay-date"
                  type="date"
                  required
                  value={form.payDate}
                  onChange={(event) => {
                    setPayDateTouched(true);
                    update("payDate", event.target.value);
                  }}
                />
              </Field>

              <Field
                label="Salary Period"
                required
                htmlFor="create-period"
                error={show("period")}
              >
                <span className="payroll-select">
                  <select
                    id="create-period"
                    value={form.period}
                    onChange={(event) => changePeriod(event.target.value)}
                  >
                    {PAYROLL_PERIODS.map((period) => (
                      <option key={period} value={period}>
                        {period}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon />
                </span>
              </Field>

              <Field label="Employee Email" htmlFor="create-email">
                <input
                  id="create-email"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  placeholder="Auto-populated"
                  value={employee?.email ?? ""}
                  className="payroll-input is-readonly"
                />
              </Field>

              <Field label="Domain" htmlFor="create-domain">
                <input
                  id="create-domain"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  placeholder="Auto-populated"
                  value={employee?.domain ?? ""}
                  className="payroll-input is-readonly"
                />
              </Field>

              <Field label="Bank Name" required htmlFor="create-bank" error={show("bankName")}>
                <input
                  id="create-bank"
                  type="text"
                  className="payroll-input"
                  value={form.bankName}
                  aria-invalid={show("bankName") ? "true" : undefined}
                  aria-describedby={show("bankName") ? "create-bank-error" : undefined}
                  onChange={(event) => update("bankName", event.target.value)}
                />
              </Field>

              <Field
                label="Total Day \ Paid"
                htmlFor="create-days"
                error={show("daysPaid")}
              >
                <input
                  id="create-days"
                  type="text"
                  inputMode="numeric"
                  className="payroll-input"
                  placeholder={`${maxDays}`}
                  value={form.daysPaid}
                  aria-invalid={show("daysPaid") ? "true" : undefined}
                  aria-describedby={show("daysPaid") ? "create-days-error" : undefined}
                  onChange={(event) =>
                    update("daysPaid", event.target.value.replace(/\D/g, "").slice(0, 2))
                  }
                />
              </Field>
            </div>
          </section>

          <div className="payroll-create__columns">
            <section aria-labelledby="create-earnings">
              <h2 id="create-earnings">Earnings</h2>
              <div className="payroll-create__table">
                <header>
                  <span>Earning component</span>
                  <span>Amount (₹)</span>
                </header>
                <AmountRows
                  components={EARNING_COMPONENTS}
                  values={earnings}
                  prefix="create-earning"
                  onChange={(key, value) =>
                    setEarnings((current) => ({ ...current, [key]: value }))
                  }
                />
              </div>
            </section>

            <section aria-labelledby="create-deductions">
              <h2 id="create-deductions">Deductions</h2>
              <div className="payroll-create__table">
                <header>
                  <span>Deduction component</span>
                  <span>Amount (₹)</span>
                </header>
                <AmountRows
                  components={DEDUCTION_COMPONENTS}
                  values={deductions}
                  prefix="create-deduction"
                  onChange={(key, value) =>
                    setDeductions((current) => ({ ...current, [key]: value }))
                  }
                />
              </div>
            </section>
          </div>

          <section className="payroll-create__summary" aria-labelledby="create-net-pay">
            <h2 id="create-net-pay">Net Pay Summary</h2>
            <dl>
              <div>
                <dt>Total Earnings</dt>
                <dd>{formatRupees(totalEarnings)}</dd>
              </div>
              <div>
                <dt>Total Deductions</dt>
                <dd>{formatRupees(totalDeductions)}</dd>
              </div>
              <div className="is-net">
                <dt>Net Pay</dt>
                <dd>{formatRupees(netPay)}</dd>
              </div>
            </dl>
            {show("amounts") && (
              <small className="payroll-field__error" role="alert">
                {errors.amounts}
              </small>
            )}
          </section>
        </div>

        <div className="payroll-form-actions">
          <button
            type="button"
            className="payroll-btn payroll-btn--secondary"
            onClick={onBack}
          >
            Cancel
          </button>
          <button type="submit" className="payroll-btn payroll-btn--primary">
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
