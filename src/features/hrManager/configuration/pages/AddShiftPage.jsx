import { useState } from "react";
import { ArrowLeftIcon } from "@/assets/icons";
import { WEEK_DAYS } from "../services/mockConfigurationData";

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AddShiftPage({ shifts, initialShift = null, onBack, onSave }) {
  const isEdit = Boolean(initialShift);
  const [form, setForm] = useState({
    name: initialShift?.name ?? "",
    code: initialShift?.code ?? "",
    startTime: initialShift?.startTime ?? "",
    endTime: initialShift?.endTime ?? "",
    days: initialShift?.days ?? [],
    description: initialShift?.description ?? "",
  });
  const [submitted, setSubmitted] = useState(false);

  const errors = {};
  const name = form.name.trim();
  const code = form.code.trim();
  if (!name) errors.name = "Enter the shift name.";
  else if (
    shifts.some(
      (shift) =>
        shift.id !== initialShift?.id &&
        shift.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    errors.name = "A shift with this name already exists.";
  }
  if (
    code &&
    shifts.some(
      (shift) =>
        shift.id !== initialShift?.id &&
        shift.code.toLowerCase() === code.toLowerCase(),
    )
  ) {
    errors.code = "This shift code is already in use.";
  }
  if (!form.startTime) errors.startTime = "Select the start time.";
  if (!form.endTime) errors.endTime = "Select the end time.";
  else if (form.startTime && form.startTime === form.endTime) {
    errors.endTime = "End time must differ from the start time.";
  }
  if (form.days.length === 0) errors.days = "Select at least one applicable day.";
  const show = (key) => (submitted ? errors[key] : undefined);

  const update = (key) => (event) => setForm((c) => ({ ...c, [key]: event.target.value }));

  function toggleDay(day) {
    setForm((current) => ({
      ...current,
      days: current.days.includes(day)
        ? current.days.filter((item) => item !== day)
        : [...current.days, day],
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    onSave({
      id: initialShift?.id ?? `shift-${Date.now()}`,
      name,
      code,
      startTime: form.startTime,
      endTime: form.endTime,
      days: WEEK_DAYS.filter((day) => form.days.includes(day)),
      domain: initialShift?.domain ?? "All domains",
      status: initialShift?.status ?? "Active",
      description: form.description.trim(),
    });
  }

  return (
    <div className="config-page config-form-page">
      <header className="config-page__header">
        <button type="button" className="config-back" onClick={onBack} aria-label="Back to shift configuration">
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>{isEdit ? "Edit Shift" : "Add Shift"}</h1>
          <p>{isEdit ? "View and update details for this employee work shift." : "Configure a new employee work shift."}</p>
        </div>
      </header>

      <form className="config-form" onSubmit={handleSubmit} noValidate>
        <h2>Shift Details</h2>
        <p className="config-form__hint">Set the shift name, hours and applicable workdays.</p>

        <div className="config-form__grid">
          <div className="config-field">
            <label htmlFor="shift-name">
              Shift Name <i aria-hidden="true">*</i>
            </label>
            <input
              id="shift-name"
              type="text"
              placeholder="Enter shift name"
              value={form.name}
              maxLength={60}
              aria-invalid={show("name") ? "true" : undefined}
              onChange={update("name")}
            />
            {show("name") && <small className="config-field__error" role="alert">{errors.name}</small>}
          </div>

          <div className="config-field">
            <label htmlFor="shift-code">Shift Code</label>
            <input
              id="shift-code"
              type="text"
              placeholder="e.g. DAY-01"
              value={form.code}
              maxLength={20}
              aria-invalid={show("code") ? "true" : undefined}
              onChange={update("code")}
            />
            {show("code") && <small className="config-field__error" role="alert">{errors.code}</small>}
          </div>

          <div className="config-field">
            <label htmlFor="shift-start">
              Start Time <i aria-hidden="true">*</i>
            </label>
            <span className="config-time">
              <input
                id="shift-start"
                type="time"
                value={form.startTime}
                aria-invalid={show("startTime") ? "true" : undefined}
                onChange={update("startTime")}
              />
              <ClockIcon />
            </span>
            {show("startTime") && <small className="config-field__error" role="alert">{errors.startTime}</small>}
          </div>

          <div className="config-field">
            <label htmlFor="shift-end">
              End Time <i aria-hidden="true">*</i>
            </label>
            <span className="config-time">
              <input
                id="shift-end"
                type="time"
                value={form.endTime}
                aria-invalid={show("endTime") ? "true" : undefined}
                onChange={update("endTime")}
              />
              <ClockIcon />
            </span>
            {show("endTime") && <small className="config-field__error" role="alert">{errors.endTime}</small>}
          </div>

          <fieldset className="config-field config-field--wide config-days">
            <legend>
              Applicable Days <i aria-hidden="true">*</i>
            </legend>
            <div className="config-days__list">
              {WEEK_DAYS.map((day) => (
                <label key={day} className={form.days.includes(day) ? "is-checked" : undefined}>
                  <input type="checkbox" checked={form.days.includes(day)} onChange={() => toggleDay(day)} />
                  <span>{day}</span>
                </label>
              ))}
            </div>
            {show("days") && <small className="config-field__error" role="alert">{errors.days}</small>}
          </fieldset>

          <div className="config-field config-field--wide">
            <label htmlFor="shift-description">Shift Description</label>
            <textarea
              id="shift-description"
              rows={4}
              maxLength={300}
              placeholder="Add a short description of this shift and its schedule."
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
            {isEdit ? "Save Changes" : "Save Shift"}
          </button>
        </div>
      </form>
    </div>
  );
}
