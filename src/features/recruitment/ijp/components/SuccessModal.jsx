import Modal from './Modal';
import { CheckIcon } from './icons';

/** Design 46 */
export default function SuccessModal({ jobTitle, email, onClose }) {
  return (
    <Modal hideHeader width={790} onClose={onClose}>
      <div className="ijp-success">
        <span className="ijp-success__icon"><CheckIcon width={44} height={44} strokeWidth={2.5} /></span>
        <h2>Application submitted</h2>
        <p>Your application for {jobTitle} has been recorded.</p>
        {email && (
          <div className="ijp-success__mail">
            <strong>CONFIRMATION EMAIL SENT</strong>
            <span>A confirmation was sent to {email}.</span>
          </div>
        )}
        <button type="button" className="ijp-btn ijp-btn--primary ijp-btn--lg" onClick={onClose} autoFocus>Got it</button>
      </div>
    </Modal>
  );
}
