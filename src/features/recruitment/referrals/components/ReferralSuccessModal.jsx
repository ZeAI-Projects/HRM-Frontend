import Modal from "../../ijp/components/Modal";

export default function ReferralSuccessModal({ referral, onClose }) {
  return (
    <Modal
      title="Referral submitted"
      subtitle="Your candidate referral has been recorded."
      onClose={onClose}
      width={600}
    >
      <div className="ijp-success">
        <div className="ijp-success__icon">
          <span aria-hidden="true">✓</span>
        </div>
        <h2>Thank you for your referral</h2>
        <p>{referral.candidateName} has been referred for this role.</p>
        <div className="ijp-success__mail">
          <span>Referral ID</span>
          <strong>{referral.referralId}</strong>
        </div>
        <button
          type="button"
          className="ijp-btn ijp-btn--primary"
          onClick={onClose}
        >
          View My Referrals
        </button>
      </div>
    </Modal>
  );
}
