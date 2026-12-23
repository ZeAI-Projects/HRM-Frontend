import Modal from "../../ijp/components/Modal";

export default function ReferralSuccessModal({ referral, onClose }) {
  return (
    <Modal hideHeader onClose={onClose} width={790}>
      <div className="ijp-success referral-success">
        <div className="ijp-success__icon">
          <span aria-hidden="true">✓</span>
        </div>
        <h2>Referral submitted</h2>
        <p>Your candidate referral was sent to the hiring team.</p>
        <div className="ijp-success__mail">
          <strong>CONFIRMATION EMAIL SENT</strong>
          <span>
            A confirmation was sent to{" "}
            {referral.candidateEmail || referral.referralId}.
          </span>
        </div>
        <button
          type="button"
          className="ijp-btn ijp-btn--primary"
          onClick={onClose}
        >
          Got it
        </button>
      </div>
    </Modal>
  );
}
