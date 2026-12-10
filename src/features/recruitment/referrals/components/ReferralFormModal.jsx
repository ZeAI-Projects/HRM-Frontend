import Modal from "../../ijp/components/Modal";

export default function ReferralFormModal({
  job,
  referralId,
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      title="Refer a candidate"
      subtitle="Recommend someone for an open role and track your referral."
      onClose={onClose}
      width={920}
    >
      <form className="ijp-form" onSubmit={onSubmit}>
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
        </div>
        <label className="ijp-check">
          <input type="checkbox" required />
          <span>
            I confirm the candidate has agreed to be referred. <i>*</i>
          </span>
        </label>
        <div className="ijp-form__footer">
          <p className="ijp-note">
            Referral information will be shared with the hiring team.
          </p>
          <div className="ijp-form__buttons">
            <button
              type="button"
              className="ijp-btn ijp-btn--soft"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="ijp-btn ijp-btn--primary">
              Submit Referral
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
