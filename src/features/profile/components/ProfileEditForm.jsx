import { useState } from "react";
import { ChevronDownIcon, CloseIcon, PlusIcon } from "@/assets/icons";
import DateInput from "@/components/common/DateInput";
import ProfileDocumentsEditor from "./ProfileDocumentsEditor";

function ProfileField({ field, value, onChange }) {
  const id = `profile-${field.name}`;
  const commonProps = {
    id,
    name: field.name,
    required: field.required,
    disabled: field.readOnly,
    onChange: (event) => onChange(field.name, event.target.value),
  };

  if (field.type === "select") {
    return (
      <select {...commonProps} value={value ?? ""}>
        <option value="">Select {field.label.toLowerCase()}</option>
        {field.options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "textarea") {
    return (
      <textarea
        {...commonProps}
        rows={3}
        value={value ?? ""}
        placeholder={`Enter ${field.label.toLowerCase()}`}
      />
    );
  }

  if (field.type === "file") {
    return (
      <div className="profile-file-field">
        <span className="profile-file-field__current">
          {value || "No file selected"}
        </span>
        <label className="profile-file-field__button" htmlFor={id}>
          Choose file
        </label>
        <input
          id={id}
          name={field.name}
          type="file"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          onChange={(event) => {
            const fileName = event.target.files?.[0]?.name;
            if (fileName) onChange(field.name, fileName);
          }}
        />
      </div>
    );
  }

  if (field.type === "date") {
    return (
      <DateInput
        {...commonProps}
        type="date"
        value={value ?? ""}
        max={new Date().toISOString().slice(0, 10)}
        onDateSelect={(date) => onChange(field.name, date)}
      />
    );
  }

  return (
    <input
      {...commonProps}
      type={field.type || "text"}
      value={value ?? ""}
      placeholder={`Enter ${field.label.toLowerCase()}`}
      min={field.type === "number" ? 1900 : undefined}
      max={field.type === "number" ? new Date().getFullYear() : undefined}
    />
  );
}

function PersonalInformationIcon() {
  return (
    <span className="profile-editor__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 20v-1.5a6.5 6.5 0 0 1 13 0V20" />
      </svg>
    </span>
  );
}

function ProfessionalInformationIcon() {
  return (
    <span className="profile-editor__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" />
      </svg>
    </span>
  );
}

function EducationInformationIcon() {
  return (
    <span className="profile-editor__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="m2 9 10-6 10 6-10 6L2 9Z" />
        <path d="M6 11.5v5c3.4 3.2 8.6 3.2 12 0v-5M22 9v6" />
      </svg>
    </span>
  );
}

function DocumentsInformationIcon() {
  return (
    <span className="profile-editor__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7" />
      </svg>
    </span>
  );
}

function ProfessionalExperienceFields({ values, onChange, onAdd, onRemove }) {
  return (
    <div className="profile-experience-editor">
      {values.experience.map((experience, index) => (
        <fieldset
          className="profile-experience-editor__record"
          key={`${experience.company || "employer"}-${index}`}
        >
          <legend className="sr-only">Previous employment {index + 1}</legend>
          <h3>Previous employment {index + 1}</h3>
          <button
            type="button"
            className="profile-experience-editor__remove"
            aria-label={`Remove previous employment ${index + 1}`}
            onClick={() => onRemove(index)}
          >
            <CloseIcon />
          </button>
          <div className="profile-experience-editor__fields">
            <label>
              <span>
                Company Name <i aria-hidden="true">*</i>
              </span>
              <input
                type="text"
                required
                value={experience.company}
                onChange={(event) =>
                  onChange(index, "company", event.target.value)
                }
              />
            </label>
            <label>
              <span>
                Designation <i aria-hidden="true">*</i>
              </span>
              <input
                type="text"
                required
                value={experience.title}
                onChange={(event) =>
                  onChange(index, "title", event.target.value)
                }
              />
            </label>
            <label>
              <span>
                Employment Type <i aria-hidden="true">*</i>
              </span>
              <select
                required
                value={experience.employmentType}
                onChange={(event) =>
                  onChange(index, "employmentType", event.target.value)
                }
              >
                <option value="">Select employment type</option>
                {["Full-time", "Part-time", "Contract", "Internship"].map(
                  (employmentType) => (
                    <option value={employmentType} key={employmentType}>
                      {employmentType}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label>
              <span>
                Joining Date <i aria-hidden="true">*</i>
              </span>
              <DateInput
                type="date"
                required
                value={experience.joiningDate}
                max={experience.relievingDate || undefined}
                onDateSelect={(date) =>
                  onChange(index, "joiningDate", date)
                }
                onChange={(event) =>
                  onChange(index, "joiningDate", event.target.value)
                }
              />
            </label>
            <label>
              <span>
                Relieving Date <i aria-hidden="true">*</i>
              </span>
              <DateInput
                type="date"
                required
                value={experience.relievingDate}
                min={experience.joiningDate || undefined}
                onDateSelect={(date) =>
                  onChange(index, "relievingDate", date)
                }
                onChange={(event) =>
                  onChange(index, "relievingDate", event.target.value)
                }
              />
            </label>
            <label className="is-wide">
              <span>
                Roles and Responsibilities <i aria-hidden="true">*</i>
              </span>
              <textarea
                rows={2}
                required
                value={experience.description}
                onChange={(event) =>
                  onChange(index, "description", event.target.value)
                }
              />
            </label>
          </div>
        </fieldset>
      ))}
      <div className="profile-experience-editor__footer">
        <button type="button" className="profile-add-member" onClick={onAdd}>
          <PlusIcon />
          Add previous employer
        </button>
        <span>Total previous experience: {values.previousExperience}</span>
      </div>
    </div>
  );
}

function EducationFields({
  values,
  onAddEducation,
  onEducationChange,
  onRemoveEducation,
  onAddSkill,
  onRemoveSkill,
  onAddCertification,
  onCertificationChange,
  onRemoveCertification,
}) {
  const [expandedRecords, setExpandedRecords] = useState([0]);
  const [skillDrafts, setSkillDrafts] = useState({});

  function addEducation() {
    onAddEducation();
    setExpandedRecords((current) => [0, ...current.map((index) => index + 1)]);
  }

  function removeEducation(index) {
    onRemoveEducation(index);
    setExpandedRecords((current) =>
      current
        .filter((item) => item !== index)
        .map((item) => (item > index ? item - 1 : item)),
    );
  }

  function addSkill(event, category) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const skill = (skillDrafts[category] || "").trim();
    if (!skill) return;
    onAddSkill(category, skill);
    setSkillDrafts((current) => ({ ...current, [category]: "" }));
  }

  function formatFileSize(size) {
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return (
    <div className="profile-education-editor">
      <section
        className="profile-education-editor__section"
        aria-labelledby="profile-education-list-title"
      >
        <header className="profile-education-editor__section-header">
          <h3 id="profile-education-list-title">Education</h3>
          <button
            type="button"
            className="profile-education-editor__add"
            onClick={addEducation}
          >
            <PlusIcon />
            Add education
          </button>
        </header>
        <div className="profile-education-editor__records">
          {values.records.map((record, index) => {
            const expanded = expandedRecords.includes(index);
            return (
              <article
                className="profile-education-editor__record"
                key={`${record.qualification || "education"}-${index}`}
              >
                <header className="profile-education-editor__record-header">
                  <div>
                    <strong>
                      {record.qualification || `Education ${index + 1}`}
                    </strong>
                    {!expanded && (
                      <p>
                        {record.institution}
                        {record.year ? ` · ${record.year}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="profile-education-editor__record-actions">
                    <button
                      type="button"
                      aria-label={`${expanded ? "Collapse" : "Expand"} education ${index + 1}`}
                      aria-expanded={expanded}
                      onClick={() =>
                        setExpandedRecords((current) =>
                          expanded
                            ? current.filter((item) => item !== index)
                            : [...current, index],
                        )
                      }
                    >
                      <ChevronDownIcon
                        className={expanded ? "is-expanded" : ""}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove education ${index + 1}`}
                      onClick={() => removeEducation(index)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                </header>
                {expanded && (
                  <div className="profile-education-editor__fields">
                    <label>
                      <span>
                        Qualification <i aria-hidden="true">*</i>
                      </span>
                      <input
                        required
                        value={record.qualification}
                        onChange={(event) =>
                          onEducationChange(
                            index,
                            "qualification",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      <span>
                        Institution / University <i aria-hidden="true">*</i>
                      </span>
                      <input
                        required
                        value={record.institution}
                        onChange={(event) =>
                          onEducationChange(
                            index,
                            "institution",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      <span>
                        Specialization <i aria-hidden="true">*</i>
                      </span>
                      <input
                        required
                        value={record.specialization}
                        onChange={(event) =>
                          onEducationChange(
                            index,
                            "specialization",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      <span>
                        Year of Passing <i aria-hidden="true">*</i>
                      </span>
                      <input
                        type="number"
                        min="1900"
                        max={new Date().getFullYear()}
                        required
                        value={record.year}
                        onChange={(event) =>
                          onEducationChange(index, "year", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      <span>
                        Completion Status <i aria-hidden="true">*</i>
                      </span>
                      <select
                        required
                        value={record.status}
                        onChange={(event) =>
                          onEducationChange(index, "status", event.target.value)
                        }
                      >
                        <option value="">Select status</option>
                        {["Completed", "In Progress", "Pursuing"].map(
                          (status) => (
                            <option value={status} key={status}>
                              {status}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section
        className="profile-education-editor__section"
        aria-labelledby="profile-education-skills-title"
      >
        <h3 id="profile-education-skills-title">Skills</h3>
        <div className="profile-education-editor__skills">
          {values.skillsByCategory.map((group) => (
            <div
              className="profile-education-editor__skill-group"
              key={group.category}
            >
              <span>
                {group.category === "Other"
                  ? "Other relevant skills"
                  : `${group.category} skills`}
              </span>
              <div className="profile-education-editor__skill-input">
                {group.skills.map((skill, index) => (
                  <span
                    className="profile-education-editor__skill"
                    key={`${skill}-${index}`}
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() => onRemoveSkill(group.category, index)}
                    >
                      <CloseIcon />
                    </button>
                  </span>
                ))}
                <input
                  aria-label={`Add ${group.category} skill`}
                  placeholder="Add skill"
                  value={skillDrafts[group.category] || ""}
                  onChange={(event) =>
                    setSkillDrafts((current) => ({
                      ...current,
                      [group.category]: event.target.value,
                    }))
                  }
                  onKeyDown={(event) => addSkill(event, group.category)}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className="profile-education-editor__section"
        aria-labelledby="profile-education-certifications-title"
      >
        <header className="profile-education-editor__section-header">
          <h3 id="profile-education-certifications-title">Certifications</h3>
          <button
            type="button"
            className="profile-education-editor__add profile-education-editor__add--certificate"
            onClick={onAddCertification}
          >
            <PlusIcon />
            Add certificate
          </button>
        </header>
        <div className="profile-education-editor__certifications">
          {values.certificationRecords.map((record, index) => {
            const attachmentId = `education-certificate-${index}`;
            return (
              <article
                className="profile-education-editor__certification"
                key={`${record.name || "certificate"}-${index}`}
              >
                <div className="profile-education-editor__record-actions">
                  <button
                    type="button"
                    aria-label={`Remove certification ${index + 1}`}
                    onClick={() => onRemoveCertification(index)}
                  >
                    <CloseIcon />
                  </button>
                </div>
                <div className="profile-education-editor__certificate-fields">
                  <label>
                    <span>
                      Certification Name <i aria-hidden="true">*</i>
                    </span>
                    <input
                      required
                      value={record.name}
                      onChange={(event) =>
                        onCertificationChange(index, "name", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    <span>
                      Issuer <i aria-hidden="true">*</i>
                    </span>
                    <input
                      required
                      value={record.issuer}
                      onChange={(event) =>
                        onCertificationChange(
                          index,
                          "issuer",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                  <label>
                    <span>
                      Issued <i aria-hidden="true">*</i>
                    </span>
                    <input
                      required
                      value={record.issued}
                      onChange={(event) =>
                        onCertificationChange(
                          index,
                          "issued",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                  <label>
                    <span>Expires</span>
                    <input
                      value={record.expires.replace(/^Expires /, "")}
                      onChange={(event) =>
                        onCertificationChange(
                          index,
                          "expires",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                </div>
                <div className="profile-education-editor__attachment">
                  <label htmlFor={attachmentId}>Certificate attachment</label>
                  <input
                    id={attachmentId}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      onCertificationChange(index, "attachment", file.name);
                      onCertificationChange(
                        index,
                        "attachmentSize",
                        formatFileSize(file.size),
                      );
                    }}
                  />
                  <span>
                    {record.attachment
                      ? `${record.attachment}${record.attachmentSize ? ` · ${record.attachmentSize}` : ""}`
                      : "No certificate attached"}
                  </span>
                  <label
                    className="profile-education-editor__attachment-button"
                    htmlFor={attachmentId}
                  >
                    {record.attachment ? "Replace file" : "Choose file"}
                  </label>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function EmergencyContacts({ contacts, onChange, onAdd, onRemove }) {
  const [collapsedContacts, setCollapsedContacts] = useState([]);

  function toggleContact(index) {
    setCollapsedContacts((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  }

  return (
    <section
      className="profile-emergency-editor"
      aria-labelledby="emergency-title"
    >
      <header className="profile-emergency-editor__heading">
        <div>
          <h3 id="emergency-title">Emergency Contact</h3>
          <p>Who should we contact in an emergency?</p>
        </div>
        <button type="button" className="profile-add-member" onClick={onAdd}>
          <PlusIcon />
          Add Member
        </button>
      </header>
      <div className="profile-emergency-editor__list">
        {contacts.map((contact, index) => {
          const isCollapsed = collapsedContacts.includes(index);
          return (
            <fieldset
              className="profile-emergency-editor__member"
              key={`${contact.email || contact.name || "contact"}-${index}`}
            >
              <legend className="sr-only">Emergency contact {index + 1}</legend>
              <div className="profile-emergency-editor__member-actions">
                <button
                  type="button"
                  aria-label={`${isCollapsed ? "Expand" : "Collapse"} contact ${index + 1}`}
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleContact(index)}
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m3 6 5 5 5-5" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={`Remove contact ${index + 1}`}
                  onClick={() => onRemove(index)}
                >
                  <CloseIcon />
                </button>
              </div>
              {!isCollapsed && (
                <div className="profile-emergency-editor__fields">
                  <label>
                    <span>
                      Contact Name <i aria-hidden="true">*</i>
                    </span>
                    <input
                      type="text"
                      required
                      value={contact.name}
                      onChange={(event) =>
                        onChange(index, "name", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    <span>
                      Relationship <i aria-hidden="true">*</i>
                    </span>
                    <select
                      required
                      value={contact.relationship}
                      onChange={(event) =>
                        onChange(index, "relationship", event.target.value)
                      }
                    >
                      <option value="">Select relationship</option>
                      {["Spouse", "Parent", "Sibling", "Child", "Other"].map(
                        (relationship) => (
                          <option value={relationship} key={relationship}>
                            {relationship}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <label>
                    <span>
                      Mobile Number <i aria-hidden="true">*</i>
                    </span>
                    <input
                      type="tel"
                      required
                      value={contact.phone}
                      onChange={(event) =>
                        onChange(index, "phone", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    <span>
                      Email <i aria-hidden="true">*</i>
                    </span>
                    <input
                      type="email"
                      required
                      value={contact.email}
                      onChange={(event) =>
                        onChange(index, "email", event.target.value)
                      }
                    />
                  </label>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}

export default function ProfileEditForm({
  section,
  values,
  onChange,
  onAddContact,
  onContactChange,
  onRemoveContact,
  onAddExperience,
  onExperienceChange,
  onRemoveExperience,
  onAddEducation,
  onEducationChange,
  onRemoveEducation,
  onAddSkill,
  onRemoveSkill,
  onAddCertification,
  onCertificationChange,
  onRemoveCertification,
  onUploadResume,
  onReplaceDocument,
  onRemoveDocument,
  onCancel,
  onSubmit,
}) {
  const isPersonal = section.id === "personal";
  const isProfessional = section.id === "professional";
  const isEducation = section.id === "education";
  const isDocuments = section.id === "documents";

  return (
    <div className="profile-editor-stack">
      {isProfessional && (
        <aside className="profile-professional-note">
          <span aria-hidden="true">i</span>
          <div>
            <strong>No previous experience?</strong>
            <p>You can leave this section blank if this is your first role.</p>
          </div>
        </aside>
      )}
      <section
        className={`profile-editor ${isPersonal ? "profile-editor--personal" : ""} ${isProfessional ? "profile-editor--professional" : ""} ${isEducation ? "profile-editor--education" : ""} ${isDocuments ? "profile-editor--documents" : ""}`}
        aria-labelledby="profile-editor-title"
      >
        <header className="profile-editor__heading">
          {isPersonal ? (
            <PersonalInformationIcon />
          ) : isProfessional ? (
            <ProfessionalInformationIcon />
          ) : isEducation ? (
            <EducationInformationIcon />
          ) : isDocuments ? (
            <DocumentsInformationIcon />
          ) : (
            <div className="profile-editor__icon" aria-hidden="true">
              {section.title.slice(0, 1)}
            </div>
          )}
          <div>
            <h2 id="profile-editor-title">
              {isPersonal ? "Personal Information" : section.title}
            </h2>
            <p>
              {isPersonal
                ? "Fields marked with * are required"
                : isProfessional
                  ? "Enter previous employment records, newest first"
                  : isEducation
                    ? "Add or update your education, skills and certifications"
                    : isDocuments
                      ? "Your documents are securely stored and visible only to authorized users"
                      : section.subtitle}
            </p>
          </div>
        </header>
        <form className="profile-editor__form" onSubmit={onSubmit}>
          {isProfessional ? (
            <ProfessionalExperienceFields
              values={values}
              onChange={onExperienceChange}
              onAdd={onAddExperience}
              onRemove={onRemoveExperience}
            />
          ) : isEducation ? (
            <EducationFields
              values={values}
              onAddEducation={onAddEducation}
              onEducationChange={onEducationChange}
              onRemoveEducation={onRemoveEducation}
              onAddSkill={onAddSkill}
              onRemoveSkill={onRemoveSkill}
              onAddCertification={onAddCertification}
              onCertificationChange={onCertificationChange}
              onRemoveCertification={onRemoveCertification}
            />
          ) : isDocuments ? (
            <ProfileDocumentsEditor
              documents={values.items}
              onUploadResume={onUploadResume}
              onReplaceDocument={onReplaceDocument}
              onRemoveDocument={onRemoveDocument}
            />
          ) : (
            <div className="profile-editor__fields">
              {section.fields.map((field) => (
                <div
                  className={`profile-form-field ${field.wide ? "is-wide" : ""}`}
                  key={field.name}
                >
                  <label htmlFor={`profile-${field.name}`}>
                    {field.label}
                    {field.required && <i aria-hidden="true"> *</i>}
                  </label>
                  <ProfileField
                    field={field}
                    value={values[field.name]}
                    onChange={onChange}
                  />
                </div>
              ))}
            </div>
          )}
          {isPersonal && (
            <EmergencyContacts
              contacts={values.emergencyContacts}
              onChange={onContactChange}
              onAdd={onAddContact}
              onRemove={onRemoveContact}
            />
          )}
          {!isDocuments && (
            <footer className="profile-editor__actions">
              <button
                type="button"
                className="profile-button profile-button--quiet"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="profile-button profile-button--primary"
              >
                Save Changes
              </button>
            </footer>
          )}
        </form>
      </section>
    </div>
  );
}
