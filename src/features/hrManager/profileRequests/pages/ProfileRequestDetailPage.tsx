import { useState, type ReactNode } from "react";
import { UserIcon } from "@/assets/icons";
import { PageBackButton } from "@/components/common/PageBackButton";
import {
  decideProfileRequest,
  getProfileRequest,
  getProfileRequestPayload,
  type DocumentsPayload,
  type EducationalDetailsPayload,
  type PersonalDetailsPayload,
  type ProfessionalDetailsPayload,
  type ProfileRequest,
} from "../data/profileRequests.data";
import "@/features/requests/pages/RequestDetailsPage.css";
import "./ProfileRequests.css";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const CapIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="m12 4 10 5-10 5L2 9l10-5Z" />
    <path d="M6 11.5v4.2c0 1.2 2.7 2.8 6 2.8s6-1.6 6-2.8v-4.2" />
  </svg>
);
const BriefcaseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
  </svg>
);
const FileIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </svg>
);
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
  </svg>
);
const AwardIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <circle cx="12" cy="9" r="5" />
    <path d="m8.5 13.5-1.5 7 5-3 5 3-1.5-7" />
  </svg>
);

function SectionCard({
  icon,
  title,
  subtitle,
  collapsible,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  collapsible?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className="pur-detail card" aria-label={title}>
      <header className="pur-detail__head">
        <span className="pur-detail__icon" aria-hidden="true">{icon}</span>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {collapsible && (
          <button
            type="button"
            className={`pur-detail__toggle${open ? " is-open" : ""}`}
            aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth={2.2}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}
      </header>
      {open && <div className="pur-detail__body">{children}</div>}
    </section>
  );
}

function Field({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`pur-field${wide ? " is-wide" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PersonalView({ data }: { data: PersonalDetailsPayload }) {
  return (
    <SectionCard
      icon={<UserIcon />}
      title="Personal Details"
      subtitle="Personal details and emergency contact information"
    >
      <div className="pur-fields">
        <Field label="Full name" value={data.fullName} />
        <Field label="Employee ID" value={data.employeeId} />
        <Field label="Work email" value={data.workEmail} />
        <Field label="Personal email" value={data.personalEmail} />
        <Field label="Mobile number" value={data.mobile} />
        <Field label="Date of birth" value={data.dateOfBirth} />
        <Field label="Gender" value={data.gender} />
        <Field label="Blood group" value={data.bloodGroup} />
        <Field label="Marital status" value={data.maritalStatus} />
      </div>
      <div className="pur-fields pur-fields--two">
        <Field label="Residential address" value={data.residentialAddress} />
        <Field label="Permanent address" value={data.permanentAddress} />
      </div>
      <h3 className="pur-subhead">Emergency Contact</h3>
      <ul className="pur-contacts">
        {data.emergencyContacts.map((contact) => (
          <li key={contact.email}>
            <strong>{contact.name}</strong>
            <span>{contact.relation}</span>
            <b>{contact.phone}</b>
            <span>{contact.email}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function EducationView({ data }: { data: EducationalDetailsPayload }) {
  return (
    <SectionCard
      icon={<CapIcon />}
      title="Educational Details"
      subtitle="Qualifications, skills and certifications"
    >
      <h3 className="pur-subhead">Education</h3>
      <ul className="pur-rows">
        {data.education.map((item) => (
          <li key={item.degree} className="pur-row">
            <span className="pur-row__icon" aria-hidden="true"><BriefcaseIcon /></span>
            <div>
              <strong>{item.degree}</strong>
              <p>{item.institution}</p>
              <small>{item.period} · {item.status}</small>
            </div>
            <span className="pur-pill pur-pill--green">{item.status}</span>
          </li>
        ))}
      </ul>
      <h3 className="pur-subhead">Skills</h3>
      <dl className="pur-skills">
        {data.skills.map((group) => (
          <div key={group.group}>
            <dt>{group.group}</dt>
            <dd>
              {group.items.map((skill) => (
                <span key={skill} className="pur-pill">{skill}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="pur-subhead">Certifications</h3>
      <ul className="pur-certs">
        {data.certifications.map((cert) => (
          <li key={cert.name}>
            <span className="pur-row__icon" aria-hidden="true"><AwardIcon /></span>
            <div>
              <strong>{cert.name}</strong>
              <small>{cert.meta}</small>
            </div>
            <button type="button" className="pur-link">View certificate</button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function ProfessionalView({ data }: { data: ProfessionalDetailsPayload }) {
  return (
    <SectionCard
      icon={<BriefcaseIcon />}
      title="Professional Details"
      subtitle="Previous employment and career history"
    >
      <ul className="pur-rows">
        {data.history.map((job) => (
          <li key={job.company} className="pur-row pur-row--job">
            <span className="pur-row__icon" aria-hidden="true"><BriefcaseIcon /></span>
            <div>
              <strong>{job.company}</strong>
              <p>{job.role}</p>
              <small>{job.description}</small>
            </div>
            <div className="pur-period">
              <span>Employment period</span>
              <strong>{job.period}</strong>
              <div>
                <b className="pur-pill">{job.duration}</b>
                <small>Total experience</small>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="pur-note">Previous experience shown: {data.totalExperience}</p>
    </SectionCard>
  );
}

function DocumentsView({ data }: { data: DocumentsPayload }) {
  return (
    <SectionCard
      icon={<FileIcon />}
      title="Documents"
      subtitle="Securely manage your profile documents"
      collapsible
    >
      <ul className="pur-docs">
        {data.documents.map((doc) => (
          <li key={doc.name}>
            <span className={`pur-doc__icon pur-doc__icon--${doc.tone}`} aria-hidden="true">
              <FileIcon />
            </span>
            <div>
              <strong>{doc.name}</strong>
              <small>{doc.meta}</small>
              <div className="pur-doc__actions">
                <button type="button" className="pur-doc__preview">Preview</button>
                <button type="button" className="pur-doc__download" aria-label={`Download ${doc.name}`}>
                  <DownloadIcon />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function pageTitle(request: ProfileRequest): string {
  const prefix =
    request.requestType === "Educational Details"
      ? "Educational Details"
      : request.requestType === "Professional Details"
        ? "Professional Details"
        : "Profile Details";
  return `${prefix} - ${request.employeeName}`;
}

/** HR Manager: review one profile update request and approve or reject it. */
export function ProfileRequestDetailPage({
  requestId,
  onBack,
  onDecided,
  readOnly = false,
}: {
  requestId: string;
  onBack: () => void;
  onDecided: () => void;
  readOnly?: boolean;
}) {
  const request = getProfileRequest(requestId);
  if (!request) {
    return (
      <div className="pur-page">
        <header className="pur-heading">
          <PageBackButton onClick={onBack} />
          <div>
            <h1>Request not found</h1>
            <p>This profile update request no longer exists.</p>
          </div>
        </header>
      </div>
    );
  }
  const payload = getProfileRequestPayload(request);
  const decide = (status: "Approved" | "Rejected") => {
    decideProfileRequest(request.id, status);
    onDecided();
  };

  return (
    <div className="pur-page">
      <header className="pur-heading">
        <PageBackButton onClick={onBack} />
        <div>
          <h1>{pageTitle(request)}</h1>
          <p>Review and manage profile update requests</p>
        </div>
      </header>

      {payload.type === "Personal Details" && <PersonalView data={payload.data} />}
      {payload.type === "Educational Details" && <EducationView data={payload.data} />}
      {payload.type === "Professional Details" && <ProfessionalView data={payload.data} />}
      {payload.type === "Manage Documents" && <DocumentsView data={payload.data} />}

      {!readOnly && request.status === "Pending" ? (
        <footer className="team-request-detail-actions">
          <button type="button" className="team-request-detail-actions__reject" onClick={() => decide("Rejected")}>
            Reject
          </button>
          <button type="button" className="team-request-detail-actions__approve" onClick={() => decide("Approved")}>
            Approve
          </button>
        </footer>
      ) : (
        <div className="pur-decision">
          <span className={`pur-status pur-status--${request.status.toLowerCase()}`}>
            <i aria-hidden="true" />
            {request.status}
          </span>
        </div>
      )}
    </div>
  );
}
