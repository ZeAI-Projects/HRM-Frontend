import { useState } from "react";
import Modal from "../../ijp/components/Modal";
import { UploadIcon } from "../../ijp/components/icons";
import { validateResume } from "../../ijp/utils/validation";

export default function ReferralFormModal({
  job,
  referralId,
  onClose,
  onSubmit,
}) {
  const [resume, setResume] = useState(null);
  const [resumeError, setResumeError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  function chooseResume(file) {
    if (!file) return;
    const error = validateResume(file);
    setResumeError(error);
    setResume(error ? null : file);
  }

  function submit(event) {
    const error = validateResume(resume);
    if (error) {
      event.preventDefault();
      setResumeError(error);
      return;
    }
    onSubmit(event, resume);
  }

  return (
    <Modal
      title="Refer a candidate"
      subtitle="Recommend someone for an open role and track your referral."
      onClose={onClose}
      width={920}
    >
      <form className="ijp-form" onSubmit={submit}>
        <label className="ijp-field">
          <span className="ijp-label ijp-label--caps">Referral job</span>
          <div className="ijp-readonly">
            <span>
              <strong>{job.title}</strong> · {job.role} · {job.location} ·{" "}
              {job.employmentType}
            </span>
          </div>
        </label>
        <div className="ijp-form__grid">
          <label className="ijp-field">
            <span className="ijp-label ijp-label--caps">
              Employee referral ID
            </span>
            <div className="ijp-readonly">
              <span>{referralId}</span>
              <em>FROM MY PROFILE</em>
            </div>
          </label>
          <label className="ijp-field">
            <span className="ijp-label ijp-label--caps">
              Candidate name <i>*</i>
            </span>
            <input
              className="ijp-input"
              name="candidateName"
              placeholder="Alex"
              required
              autoComplete="name"
            />
          </label>
          <label className="ijp-field">
            <span className="ijp-label ijp-label--caps">
              Candidate email <i>*</i>
            </span>
            <input
              className="ijp-input"
              name="candidateEmail"
              type="email"
              placeholder="alex@email.com"
              required
              autoComplete="email"
            />
          </label>
          <label className="ijp-field">
            <span className="ijp-label ijp-label--caps">
              Phone number <i>*</i>
            </span>
            <input
              className="ijp-input"
              name="phone"
              type="tel"
              placeholder="+91 00000 00000"
              required
              autoComplete="tel"
            />
          </label>
          <label className="ijp-field ijp-field--wide">
            <span className="ijp-label ijp-label--caps">
              Relationship to candidate <i>*</i>
            </span>
            <select
              className="ijp-input"
              name="relationship"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Select relationship
              </option>
              <option>Former colleague</option>
              <option>Friend</option>
              <option>Professional network</option>
              <option>Other</option>
            </select>
          </label>
          <label className="ijp-field ijp-field--wide">
            <span className="ijp-label ijp-label--caps">
              Why do you recommend this candidate? <i>*</i>
            </span>
            <textarea
              className="ijp-input ijp-textarea"
              name="recommendationReason"
              rows={3}
              maxLength={1000}
              placeholder="Share relevant experience, skills, or context for the hiring team."
              required
            />
          </label>
          <label className="ijp-field ijp-field--wide">
            <span className="ijp-label ijp-label--caps">
              Resume <i>*</i>
            </span>
            <div
              className={`ijp-drop${dragOver ? " is-over" : ""}${resumeError ? " has-error" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragOver(false);
                chooseResume(event.dataTransfer.files?.[0]);
              }}
            >
              <input
                id="referral-resume"
                type="file"
                accept=".pdf,.docx"
                hidden
                onChange={(event) => {
                  chooseResume(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <label
                htmlFor="referral-resume"
                className="ijp-drop__label referral-resume__label"
              >
                <UploadIcon />
                <span className="ijp-drop__cta">
                  {resume ? resume.name : "Choose candidate resume (PDF or DOCX)"}
                </span>
                <span className="ijp-drop__hint">
                  {resume
                    ? `${(resume.size / 1024).toFixed(0)} KB · click to replace`
                    : "Maximum file size 5 MB · drag and drop or browse"}
                </span>
              </label>
            </div>
            {resumeError && (
              <span className="ijp-error" role="alert">
                {resumeError}
              </span>
            )}
          </label>
        </div>
        <label className="ijp-check">
          <input type="checkbox" required />
          <span>
            I have the candidate&apos;s permission to share these details with the Hiring team.
            <i>*</i>
          </span>
        </label>
        <div className="ijp-form__footer">
          <p className="ijp-note">
            A referral confirmation email will be sent after submission.
          </p>
          <div className="ijp-form__buttons">
            <button
              type="button"
              className="ijp-btn ijp-btn--soft"
              onClick={onClose}
            >
              Back
            </button>
            <button type="submit" className="ijp-btn ijp-btn--primary">
              Refer Now
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
