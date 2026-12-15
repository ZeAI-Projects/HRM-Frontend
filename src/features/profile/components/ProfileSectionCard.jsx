import { useState } from "react";
import { ChevronDownIcon, EditIcon } from "@/assets/icons";
import { formatProfileDate } from "../utils/profileUtils";

function SectionIcon({ sectionId }) {
  const drawings = {
    personal: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 20v-1.5a6.5 6.5 0 0 1 13 0V20" />
      </>
    ),
    education: (
      <>
        <path d="m2 9 10-6 10 6-10 6L2 9Z" />
        <path d="M6 11.5v5c3.4 3.2 8.6 3.2 12 0v-5M22 9v6" />
      </>
    ),
    professional: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" />
      </>
    ),
    documents: (
      <>
        <path d="M6 2h8l5 5v15H6z" />
        <path d="M14 2v6h5M9 13h7M9 17h7" />
      </>
    ),
  };

  return (
    <span className="profile-section-card__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        {drawings[sectionId]}
      </svg>
    </span>
  );
}

function Detail({ label, value, wide = false }) {
  return (
    <div className={`profile-detail ${wide ? "is-wide" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function PersonalContent({ values }) {
  return (
    <>
      <dl className="profile-personal-grid">
        <Detail label="Full Name" value={values.fullName} />
        <Detail label="Employee ID" value={values.employeeId} />
        <Detail label="Work Email" value={values.workEmail} />
        <Detail label="Personal Email" value={values.personalEmailDisplay} />
        <Detail label="Mobile Number" value={values.phone} />
        <Detail
          label="Date of Birth"
          value={formatProfileDate(values.dateOfBirth)}
        />
        <Detail label="Gender" value={values.gender} />
        <Detail label="Blood Group" value={values.bloodGroup} />
        <Detail label="Marital Status" value={values.maritalStatus} />
        <Detail
          label="Residential Address"
          value={values.residentialAddress}
          wide
        />
        <Detail
          label="Permanent Address"
          value={values.permanentAddress}
          wide
        />
      </dl>
      <div className="profile-emergency">
        <h3>Emergency Contact</h3>
        <div className="profile-emergency__list">
          {values.emergencyContacts.map((contact) => (
            <div className="profile-emergency__row" key={contact.email}>
              <strong>{contact.name}</strong>
              <span>{contact.relationship}</span>
              <strong>{contact.phone}</strong>
              <span>{contact.email}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function EducationContent({ values }) {
  return (
    <div className="profile-education">
      <h3>Education</h3>
      <div className="profile-education__records">
        {values.records.map((record) => (
          <article
            className="profile-education__record"
            key={record.qualification}
          >
            <span className="profile-education__record-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 20h16M6 18V6h12v12M9 9h6M9 12h6" />
              </svg>
            </span>
            <div>
              <strong>{record.qualification}</strong>
              <p>
                {record.institution} · {record.specialization}
              </p>
              <span>
                {record.year} · {record.status}
              </span>
            </div>
            <span className="profile-pill profile-pill--green">
              {record.status}
            </span>
          </article>
        ))}
      </div>

      <div className="profile-subsection">
        <h3>Skills</h3>
        <div className="profile-skills">
          {values.skillsByCategory.map((group) => (
            <div className="profile-skills__row" key={group.category}>
              <strong>{group.category}</strong>
              <div>
                {group.skills.map((skill) => (
                  <span
                    className="profile-pill profile-pill--purple"
                    key={skill}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="profile-subsection">
        <h3>Certifications</h3>
        <div className="profile-certifications">
          {values.certificationRecords.map((certification) => (
            <article className="profile-certification" key={certification.name}>
              <span className="profile-certification__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7 3h10v13H7zM9 16v5l3-2 3 2v-5M10 7h4M10 10h4" />
                </svg>
              </span>
              <div>
                <strong>{certification.name}</strong>
                <p>
                  {certification.issuer} · Issued {certification.issued} ·{" "}
                  {certification.expires}
                </p>
              </div>
              <button type="button" className="profile-text-button">
                View certificate
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfessionalContent({ values }) {
  return (
    <>
      <div className="profile-experience-list">
        {values.experience.map((experience) => (
          <article className="profile-experience" key={experience.company}>
            <span className="profile-experience__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M3 8h18v13H3zM8 8V5h8v3M3 12h18M10 12v2h4v-2" />
              </svg>
            </span>
            <div className="profile-experience__main">
              <strong>{experience.company}</strong>
              <p>
                {experience.title} · {experience.employmentType}
              </p>
              <span>{experience.description}</span>
            </div>
            <div className="profile-experience__period">
              <span>Employment Period</span>
              <strong>{experience.period}</strong>
              <small>
                <b>{experience.duration}</b>
                Total experience
              </small>
            </div>
          </article>
        ))}
      </div>
      <p className="profile-experience__total">
        Previous experience shown: {values.previousExperience}
      </p>
    </>
  );
}

function DocumentsContent({ values }) {
  return (
    <div className="profile-documents">
      {values.items.map((document) => (
        <article className="profile-document" key={document.name}>
          <span
            className={`profile-document__icon profile-document__icon--${document.color}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7" />
            </svg>
          </span>
          <div className="profile-document__body">
            <strong>{document.name}</strong>
            <p>
              {document.format} · {document.size} · Uploaded {document.uploaded}
            </p>
            <div className="profile-document__actions">
              <button type="button">Preview</button>
              <button type="button" aria-label={`Download ${document.name}`}>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14" />
                </svg>
              </button>
            </div>
          </div>
          <button
            type="button"
            className="profile-document__more"
            aria-label={`More actions for ${document.name}`}
          >
            ⋮
          </button>
        </article>
      ))}
    </div>
  );
}

export default function ProfileSectionCard({
  section,
  values,
  onEdit,
  readOnly = false,
}) {
  const [expanded, setExpanded] = useState(true);

  function renderContent() {
    if (section.id === "personal") return <PersonalContent values={values} />;
    if (section.id === "education") return <EducationContent values={values} />;
    if (section.id === "professional") {
      return <ProfessionalContent values={values} />;
    }
    return <DocumentsContent values={values} />;
  }

  return (
    <section
      className={`profile-section-card profile-section-card--${section.id}`}
      aria-labelledby={`${section.id}-title`}
    >
      <header className="profile-section-card__header">
        <SectionIcon sectionId={section.id} />
        <div className="profile-section-card__heading">
          <h2 id={`${section.id}-title`}>{section.title}</h2>
          <p>{section.subtitle}</p>
        </div>
        <div className="profile-section-card__actions">
          {!readOnly && (
            <button
              className="profile-edit-button"
              type="button"
              onClick={onEdit}
              aria-label={`Edit ${section.title}`}
            >
              <EditIcon />
              <span>Edit</span>
            </button>
          )}
          <button
            className="profile-section-card__toggle"
            type="button"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${section.title}`}
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
          >
            <ChevronDownIcon />
          </button>
        </div>
      </header>
      {expanded && (
        <div className="profile-section-card__content">{renderContent()}</div>
      )}
    </section>
  );
}
