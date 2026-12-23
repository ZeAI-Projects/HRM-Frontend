import { useState } from "react";
import DateInput from "@/components/common/DateInput";
import { ArrowLeftIcon } from "@/assets/icons";
import { ChevronDownIcon } from "@/features/recruitment/ijp/components/icons";
import { HOLIDAY_TYPE_OPTIONS } from "../services/mockConfigurationData";

export default function AddHolidayPage({ holidays, initialHoliday = null, onBack, onSave }) {
  const isEdit = Boolean(initialHoliday);
  const [form, setForm] = useState({
    name: initialHoliday?.name ?? "",
    date: initialHoliday?.date ?? "",
    type: initialHoliday?.type ?? "",
    description: initialHoliday?.description ?? "",
  });
  const [submitted, setSubmitted] = useState(false);

  const errors = {};
  if (!form.name.trim()) errors.name = "Enter the holiday name.";
  if (!form.date) errors.date = "Select the holiday date.";
  else if (
    holidays.some(
      (holiday) =>
        holiday.id !== initialHoliday?.id &&
        holiday.date === form.date &&
        holiday.name.trim().toLowerCase() === form.name.trim().toLowerCase(),
    )
  ) {
    errors.name = "This holiday already exists on the selected date.";
  }
  const show = (key) => (submitted ? errors[key] : undefined);
  const typeOptions =
    form.type && !HOLIDAY_TYPE_OPTIONS.includes(form.type)
      ? [form.type, ...HOLIDAY_TYPE_OPTIONS]
      : HOLIDAY_TYPE_OPTIONS;

  const update = (key) => (event) => setForm((c) => ({ ...c, [key]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    onSave({
      id: initialHoliday?.id ?? `h-${form.date}-${Date.now()}`,
      date: form.date,
      name: form.name.trim(),
      type: form.type || "Other",
      description: form.description.trim(),
    });
  }

  return (
    <div className="config-page config-form-page">
      <header className="config-page__header">
        <button type="button" className="config-back" onClick={onBack} aria-label="Back to holiday configuration">
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{isEdit ? "Edit Holiday" : "Add Holiday"}</h1>
          <p>
            {isEdit
              ? "View and update details for this organisation holiday."
              : "Add a holiday to the organisation's holiday calendar."}
          </p>
        </div>
      </header>

      <form className="config-form" onSubmit={handleSubmit} noValidate>
        <h2>Holiday Details</h2>
        <p className="config-form__hint">Provide details for the organisation&apos;s holiday calendar.</p>

        <div className="config-form__grid">
          <div className="config-field">
            <label htmlFor="holiday-name">
              Holiday Name <i aria-hidden="true">*</i>
            </label>
            <input
              id="holiday-name"
              type="text"
              placeholder="Enter holiday name"
              value={form.name}
              maxLength={80}
              aria-invalid={show("name") ? "true" : undefined}
              aria-describedby={show("name") ? "holiday-name-error" : undefined}
              onChange={update("name")}
            />
            {show("name") && <small id="holiday-name-error" className="config-field__error" role="alert">{errors.name}</small>}
          </div>

          <div className="config-field">
            <label htmlFor="holiday-date">
              Holiday Date <i aria-hidden="true">*</i>
            </label>
            <DateInput
              id="holiday-date"
              type="date"
              required
              placeholder="Select holiday date"
              value={form.date}
              onChange={update("date")}
            />
            {show("date") && <small className="config-field__error" role="alert">{errors.date}</small>}
          </div>

          <div className="config-field">
            <label htmlFor="holiday-type">Holiday Type</label>
            <span className="config-select">
              <select id="holiday-type" value={form.type} onChange={update("type")}>
                <option value="">Select holiday type</option>
                {typeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDownIcon />
            </span>
            <small className="config-field__note">Options: {HOLIDAY_TYPE_OPTIONS.join(", ")}</small>
          </div>

          <div className="config-field config-field--wide">
            <label htmlFor="holiday-description">Description</label>
            <textarea
              id="holiday-description"
              rows={4}
              maxLength={300}
              placeholder="Add details about this holiday, if needed."
              value={form.description}
              onChange={update("description")}
            />
          </div>
        </div>

        <div className="config-form__actions">
          <button type="button" className="config-btn config-btn--soft" onClick={onBack}>
            Cancel
          </button>
          <button type="submit" className="config-btn config-btn--primary">
            {isEdit ? "Save Changes" : "Save Holiday"}
          </button>
        </div>
      </form>
    </div>
  );
}
