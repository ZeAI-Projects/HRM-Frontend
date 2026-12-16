import { useState } from "react";
import { ArrowLeftIcon, CheckIcon, CloseIcon } from "@/assets/icons";
import ProfileEditForm from "../components/ProfileEditForm";
import ProfileIdentityCard from "../components/ProfileIdentityCard";
import ProfileSectionCard from "../components/ProfileSectionCard";
import { useProfileData } from "../hooks/useProfileData";
import { PROFILE_SECTIONS } from "../services/mockProfileData";
import "../styles/profile.css";

export default function MyProfilePage({
  onBack,
  readOnly = false,
  profileData,
}) {
  const { profile, updateSection } = useProfileData(profileData);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const editingSection = PROFILE_SECTIONS.find(
    ({ id }) => id === editingSectionId,
  );

  function startEditing(section) {
    setEditingSectionId(section.id);
    const sectionDraft = { ...profile[section.id] };
    if (section.id === "personal") {
      sectionDraft.emergencyContacts = profile.personal.emergencyContacts
        .slice(0, 1)
        .map((contact) => ({ ...contact }));
    }
    if (section.id === "professional") {
      sectionDraft.experience = profile.professional.experience.map((item) => ({
        ...item,
      }));
    }
    if (section.id === "education") {
      sectionDraft.records = profile.education.records.map((record) => ({
        ...record,
      }));
      sectionDraft.skillsByCategory = profile.education.skillsByCategory.map(
        (group) => ({ ...group, skills: [...group.skills] }),
      );
      sectionDraft.certificationRecords =
        profile.education.certificationRecords.map((record) => ({
          ...record,
        }));
    }
    if (section.id === "documents") {
      sectionDraft.items = profile.documents.items
        .filter(
          (document) =>
            document.name !== "Resume" && document.name !== "12th Mark Sheet",
        )
        .map((document) => ({
          ...document,
          name:
            document.name === "Aadhar Card" ? "Aadhaar Card" : document.name,
        }));
    }
    setDraft(sectionDraft);
  }

  function cancelEditing() {
    setEditingSectionId(null);
    setDraft(null);
  }

  function updateDraft(fieldName, value) {
    setDraft((current) => ({ ...current, [fieldName]: value }));
  }

  function addEmergencyContact() {
    setDraft((current) => ({
      ...current,
      emergencyContacts: [
        ...current.emergencyContacts,
        { name: "", relationship: "", phone: "", email: "" },
      ],
    }));
  }

  function updateEmergencyContact(index, fieldName, value) {
    setDraft((current) => ({
      ...current,
      emergencyContacts: current.emergencyContacts.map((contact, itemIndex) =>
        itemIndex === index ? { ...contact, [fieldName]: value } : contact,
      ),
    }));
  }

  function removeEmergencyContact(index) {
    setDraft((current) => ({
      ...current,
      emergencyContacts: current.emergencyContacts.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  function addProfessionalExperience() {
    setDraft((current) => ({
      ...current,
      experience: [
        {
          company: "",
          title: "",
          employmentType: "",
          joiningDate: "",
          relievingDate: "",
          description: "",
        },
        ...current.experience,
      ],
    }));
  }

  function updateProfessionalExperience(index, fieldName, value) {
    setDraft((current) => ({
      ...current,
      experience: current.experience.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [fieldName]: value } : item,
      ),
    }));
  }

  function removeProfessionalExperience(index) {
    setDraft((current) => ({
      ...current,
      experience: current.experience.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  function addEducationRecord() {
    setDraft((current) => ({
      ...current,
      records: [
        {
          qualification: "",
          institution: "",
          specialization: "",
          year: "",
          status: "",
        },
        ...current.records,
      ],
    }));
  }

  function updateEducationRecord(index, fieldName, value) {
    setDraft((current) => ({
      ...current,
      records: current.records.map((record, itemIndex) =>
        itemIndex === index ? { ...record, [fieldName]: value } : record,
      ),
    }));
  }

  function removeEducationRecord(index) {
    setDraft((current) => ({
      ...current,
      records: current.records.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  function addEducationSkill(category, skill) {
    setDraft((current) => ({
      ...current,
      skillsByCategory: current.skillsByCategory.map((group) =>
        group.category === category
          ? { ...group, skills: [...group.skills, skill] }
          : group,
      ),
    }));
  }

  function removeEducationSkill(category, skillIndex) {
    setDraft((current) => ({
      ...current,
      skillsByCategory: current.skillsByCategory.map((group) =>
        group.category === category
          ? {
              ...group,
              skills: group.skills.filter(
                (_, itemIndex) => itemIndex !== skillIndex,
              ),
            }
          : group,
      ),
    }));
  }

  function addCertification() {
    setDraft((current) => ({
      ...current,
      certificationRecords: [
        {
          name: "",
          issuer: "",
          issued: "",
          expires: "",
          attachment: "",
          attachmentSize: "",
        },
        ...current.certificationRecords,
      ],
    }));
  }

  function updateCertification(index, fieldName, value) {
    setDraft((current) => ({
      ...current,
      certificationRecords: current.certificationRecords.map(
        (record, itemIndex) =>
          itemIndex === index ? { ...record, [fieldName]: value } : record,
      ),
    }));
  }

  function removeCertification(index) {
    setDraft((current) => ({
      ...current,
      certificationRecords: current.certificationRecords.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  function uploadResume(fileDetails) {
    setDraft((current) => ({
      ...current,
      items: [
        {
          ...fileDetails,
          name: "Resume",
          color: "red",
          uploaded: profile.lastUpdated,
        },
        ...current.items.filter((document) => document.name !== "Resume"),
      ],
    }));
  }

  function replaceDocument(index, fileDetails) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((document, itemIndex) =>
        itemIndex === index
          ? {
              ...document,
              ...fileDetails,
              uploaded: profile.lastUpdated,
            }
          : document,
      ),
    }));
  }

  function removeDocument(index) {
    setDraft((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  function saveSection(event) {
    event.preventDefault();
    if (
      editingSectionId === "personal" ||
      editingSectionId === "professional" ||
      editingSectionId === "education" ||
      editingSectionId === "documents"
    ) {
      setConfirmation(editingSectionId);
      return;
    }
    updateSection(editingSectionId, draft);
    setConfirmation(editingSection.title);
    cancelEditing();
  }

  function dismissConfirmation() {
    setConfirmation(null);
    if (
      confirmation === "personal" ||
      confirmation === "professional" ||
      confirmation === "education" ||
      confirmation === "documents"
    ) {
      cancelEditing();
    }
  }

  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <button
          className="profile-page__back"
          type="button"
          onClick={editingSection ? cancelEditing : onBack}
          aria-label={editingSection ? "Back to My Profile" : "Go back"}
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>
            {editingSection
              ? editingSection.id === "personal"
                ? "Edit Personal Information"
                : editingSection.id === "professional"
                  ? "Edit Professional Details"
                  : editingSection.id === "education"
                    ? "Edit Educational Details"
                    : editingSection.id === "documents"
                      ? "Manage Documents"
                      : `Edit ${editingSection.title}`
              : readOnly
                ? "Employee Profile"
                : "My Profile"}
          </h1>
          <p>
            {editingSection
              ? editingSection.id === "personal"
                ? "Update your personal details and emergency contact information"
                : editingSection.id === "professional"
                  ? "Add or update your previous employment history"
                  : editingSection.id === "education"
                    ? "Manage qualifications, skills and certifications"
                    : editingSection.id === "documents"
                      ? "Upload, preview and manage your employee profile documents"
                      : editingSection.subtitle
              : readOnly
                ? "View employee personal, educational and professional information"
                : "View and manage your personal, educational and professional information"}
          </p>
        </div>
        {(!editingSection || editingSection.id === "documents") && (
          <div className="profile-page__last-updated">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M4 12h10M4 18h7" />
            </svg>
            <span>Last updated: {profile.lastUpdated}</span>
          </div>
        )}
      </header>

      <div className="profile-layout">
        <ProfileIdentityCard
          identity={profile.identity}
          compact={Boolean(editingSection)}
        />
        {editingSection ? (
          <ProfileEditForm
            section={editingSection}
            values={draft}
            onChange={updateDraft}
            onAddContact={addEmergencyContact}
            onContactChange={updateEmergencyContact}
            onRemoveContact={removeEmergencyContact}
            onAddExperience={addProfessionalExperience}
            onExperienceChange={updateProfessionalExperience}
            onRemoveExperience={removeProfessionalExperience}
            onAddEducation={addEducationRecord}
            onEducationChange={updateEducationRecord}
            onRemoveEducation={removeEducationRecord}
            onAddSkill={addEducationSkill}
            onRemoveSkill={removeEducationSkill}
            onAddCertification={addCertification}
            onCertificationChange={updateCertification}
            onRemoveCertification={removeCertification}
            onUploadResume={uploadResume}
            onReplaceDocument={replaceDocument}
            onRemoveDocument={removeDocument}
            onCancel={cancelEditing}
            onSubmit={saveSection}
          />
        ) : (
          <section className="profile-sections" aria-label="Profile details">
            {PROFILE_SECTIONS.map((section) => (
              <ProfileSectionCard
                key={section.id}
                section={section}
                values={profile[section.id]}
                onEdit={readOnly ? undefined : () => startEditing(section)}
              />
            ))}
          </section>
        )}
      </div>

      {confirmation &&
        confirmation !== "personal" &&
        confirmation !== "professional" &&
        confirmation !== "education" &&
        confirmation !== "documents" && (
          <div className="profile-confirmation__backdrop">
            <section
              className="profile-confirmation"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-confirmation-title"
            >
              <button
                type="button"
                className="profile-confirmation__close"
                aria-label="Close confirmation"
                onClick={dismissConfirmation}
              >
                <CloseIcon />
              </button>
              <div className="profile-confirmation__check">
                <CheckIcon />
              </div>
              <h2 id="profile-confirmation-title">
                Details Updated Successfully
              </h2>
              <p>Your {confirmation.toLowerCase()} have been saved.</p>
              <button
                className="profile-button profile-button--primary"
                type="button"
                onClick={dismissConfirmation}
              >
                Back to My Profile
              </button>
            </section>
          </div>
        )}
      {(confirmation === "personal" ||
        confirmation === "professional" ||
        confirmation === "education" ||
        confirmation === "documents") && (
        <div className="profile-confirmation__backdrop">
          <section
            className="profile-confirmation profile-confirmation--request"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-confirmation-title"
          >
            <div className="profile-confirmation__check">
              <CheckIcon />
            </div>
            <h2 id="profile-confirmation-title">Change request submitted</h2>
            <p>
              Your profile change request has been made.
              <br />
              It will be reviewed and approved by your HR Manager.
            </p>
            <div className="profile-confirmation__status">
              <i aria-hidden="true" />
              <strong>Status: Pending HR Manager approval</strong>
            </div>
            <button
              className="profile-button profile-button--primary"
              type="button"
              onClick={dismissConfirmation}
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
