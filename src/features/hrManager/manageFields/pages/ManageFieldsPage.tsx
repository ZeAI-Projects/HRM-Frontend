import { useEffect, useMemo, useState } from "react";
import { PageBackButton } from "@/components/common/PageBackButton";
import { StatusBanner } from "@/components/common/StatusBanner";
import {
  INITIAL_CONFIGURATION_FIELDS,
  type ConfigurationField,
  type ConfigurationValue,
} from "../data/manageFields.data";
import {
  AddConfigurationDialog,
  DeleteValueDialog,
  ValueDialog,
} from "../components/ManageFieldsDialogs";
import "./ManageFieldsPage.css";

type Dialog =
  | { kind: "add-configuration" }
  | { kind: "add-value"; fieldId: string }
  | { kind: "edit-value"; fieldId: string; valueId: string }
  | { kind: "delete-value"; fieldId: string; valueId: string }
  | null;

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d={open ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** HR Manager: Configurations > Manage Fields. */
export function ManageFieldsPage({
  onBack,
  readOnly = false,
}: {
  onBack: () => void;
  readOnly?: boolean;
}) {
  const [fields, setFields] = useState<ConfigurationField[]>(
    INITIAL_CONFIGURATION_FIELDS,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(
    INITIAL_CONFIGURATION_FIELDS[0]?.id ?? null,
  );
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const visibleFields = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return fields.filter((field) => {
      if (fieldFilter !== "all" && field.id !== fieldFilter) return false;
      if (!term) return true;
      return (
        field.name.toLowerCase().includes(term) ||
        field.description.toLowerCase().includes(term) ||
        field.values.some((value) => value.name.toLowerCase().includes(term))
      );
    });
  }, [fields, searchTerm, fieldFilter]);

  function updateField(fieldId: string, update: (field: ConfigurationField) => ConfigurationField) {
    setFields((current) =>
      current.map((field) => (field.id === fieldId ? update(field) : field)),
    );
  }

  function findField(fieldId: string) {
    return fields.find((field) => field.id === fieldId);
  }

  function findValue(fieldId: string, valueId: string): ConfigurationValue | undefined {
    return findField(fieldId)?.values.find((value) => value.id === valueId);
  }

  function nameTaken(names: string[], candidate: string, ignore?: string) {
    return names.some(
      (name) =>
        name.toLowerCase() === candidate.toLowerCase() &&
        name.toLowerCase() !== ignore?.toLowerCase(),
    );
  }

  function validateConfigurationName(name: string): string | null {
    if (!name) return "Enter a configuration name.";
    if (nameTaken(fields.map((field) => field.name), name)) {
      return "A configuration with this name already exists.";
    }
    return null;
  }

  function validateValueName(fieldId: string, name: string, ignore?: string): string | null {
    if (!name) return "Name is required.";
    const field = findField(fieldId);
    if (field && nameTaken(field.values.map((value) => value.name), name, ignore)) {
      return "This value already exists in the configuration.";
    }
    return null;
  }

  function handleCreateConfiguration(name: string) {
    let id = slugify(name) || "configuration";
    const base = id;
    let suffix = 2;
    while (fields.some((field) => field.id === id)) id = `${base}-${suffix++}`;
    setFields((current) => [
      ...current,
      { id, name, description: "Custom configuration", values: [] },
    ]);
    setExpandedId(id);
    setFieldFilter("all");
    setSearchTerm("");
    setDialog(null);
    setNotice("Configuration created.");
  }

  function handleSaveValue(name: string, description: string) {
    if (!dialog) return;
    if (dialog.kind === "add-value") {
      updateField(dialog.fieldId, (field) => ({
        ...field,
        values: [
          ...field.values,
          { id: `${field.id}-${Date.now()}`, name, description, active: true },
        ],
      }));
      setNotice("Configuration value added.");
    } else if (dialog.kind === "edit-value") {
      updateField(dialog.fieldId, (field) => ({
        ...field,
        values: field.values.map((value) =>
          value.id === dialog.valueId ? { ...value, name, description } : value,
        ),
      }));
      setNotice("Configuration value updated.");
    }
    setDialog(null);
  }

  function handleDeleteValue() {
    if (dialog?.kind !== "delete-value") return;
    updateField(dialog.fieldId, (field) => ({
      ...field,
      values: field.values.filter((value) => value.id !== dialog.valueId),
    }));
    setDialog(null);
    setNotice("Configuration value permanently deleted.");
  }

  function toggleValue(fieldId: string, valueId: string) {
    updateField(fieldId, (field) => ({
      ...field,
      values: field.values.map((value) =>
        value.id === valueId ? { ...value, active: !value.active } : value,
      ),
    }));
  }

  const editing =
    dialog?.kind === "edit-value" ? findValue(dialog.fieldId, dialog.valueId) : undefined;
  const deleting =
    dialog?.kind === "delete-value" ? findValue(dialog.fieldId, dialog.valueId) : undefined;

  return (
    <div className="mf-page">
      <header className="mf-heading">
        <div className="mf-heading__title">
          <PageBackButton onClick={onBack} />
          <div>
            <h1>Manage Fields</h1>
            <p>Manage configurable fields and standard values across ZEKA HRM modules.</p>
          </div>
        </div>
        <div className="mf-heading__tools">
          <label className="mf-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.2 4.2" />
            </svg>
            <input
              type="search"
              aria-label="Search configurations"
              placeholder="Search configurations..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>
          <select
            className="mf-select"
            aria-label="Filter by configuration"
            value={fieldFilter}
            onChange={(event) => setFieldFilter(event.target.value)}
          >
            <option value="all">All Fields</option>
            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name}
              </option>
            ))}
          </select>
          {!readOnly && (
            <button
              type="button"
              className="mf-add-configuration"
              onClick={() => setDialog({ kind: "add-configuration" })}
            >
              + Add Configuration
            </button>
          )}
        </div>
      </header>

      <span className="mf-count">{fields.length} configurations</span>

      <section className="mf-list card" aria-label="Configurations">
        {notice && (
          <StatusBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />
        )}

        {visibleFields.length === 0 && (
          <p className="mf-empty">No configurations match your search.</p>
        )}

        {visibleFields.map((field) => {
          const open = expandedId === field.id;
          return (
            <article key={field.id} className={`mf-item${open ? " is-open" : ""}`}>
              <button
                type="button"
                className="mf-item__head"
                aria-expanded={open}
                aria-controls={`mf-panel-${field.id}`}
                onClick={() => setExpandedId(open ? null : field.id)}
              >
                <span className="mf-item__title">
                  <strong>{field.name}</strong>
                  <small>{field.description}</small>
                </span>
                <span className="mf-item__badge">
                  {field.values.length} {field.values.length === 1 ? "value" : "values"}
                </span>
                <span className="mf-item__chevron">
                  <Chevron open={open} />
                </span>
              </button>

              {open && (
                <div className="mf-item__panel" id={`mf-panel-${field.id}`}>
                  <div className="mf-item__panel-head">
                    <h3>Manage values</h3>
                    {!readOnly && (
                      <button
                        type="button"
                        className="mf-add-field"
                        onClick={() => setDialog({ kind: "add-value", fieldId: field.id })}
                      >
                        + Add Field
                      </button>
                    )}
                  </div>
                  {field.values.length === 0 ? (
                    <p className="mf-empty mf-empty--inline">
                      No values yet.{!readOnly ? ' Use “Add Field” to create the first one.' : ""}
                    </p>
                  ) : (
                    <ul className="mf-values">
                      {field.values.map((value) => (
                        <li key={value.id} className={value.active ? "" : "is-inactive"}>
                          <span className="mf-values__text">
                            <strong>{value.name}</strong>
                            {value.description && (
                              <small>Description: {value.description}</small>
                            )}
                          </span>
                          {!readOnly && (
                            <>
                              <button
                                type="button"
                                className="mf-btn mf-btn--edit"
                                aria-label={`Edit ${value.name}`}
                                onClick={() =>
                                  setDialog({
                                    kind: "edit-value",
                                    fieldId: field.id,
                                    valueId: value.id,
                                  })
                                }
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="mf-btn mf-btn--delete"
                                aria-label={`Delete ${value.name}`}
                                onClick={() =>
                                  setDialog({
                                    kind: "delete-value",
                                    fieldId: field.id,
                                    valueId: value.id,
                                  })
                                }
                              >
                                Delete
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={value.active}
                            aria-label={`${value.name} is ${value.active ? "active" : "inactive"}`}
                            className={`mf-switch${value.active ? " is-on" : ""}`}
                            disabled={readOnly}
                            onClick={() => {
                              if (!readOnly) toggleValue(field.id, value.id);
                            }}
                          >
                            <span />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {dialog?.kind === "add-configuration" && (
        <AddConfigurationDialog
          validateName={validateConfigurationName}
          onCreate={handleCreateConfiguration}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "add-value" && (
        <ValueDialog
          mode="add"
          validateName={(name) => validateValueName(dialog.fieldId, name)}
          onSave={handleSaveValue}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "edit-value" && editing && (
        <ValueDialog
          mode="edit"
          initialName={editing.name}
          initialDescription={editing.description}
          validateName={(name) => validateValueName(dialog.fieldId, name, editing.name)}
          onSave={handleSaveValue}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete-value" && deleting && (
        <DeleteValueDialog
          valueName={deleting.name}
          onConfirm={handleDeleteValue}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
