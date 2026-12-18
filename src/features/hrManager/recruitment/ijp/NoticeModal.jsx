import Modal from '@/features/recruitment/ijp/components/Modal';
import { CheckIcon } from '@/features/recruitment/ijp/components/icons';

/** Small success popup used after publishing / configuring a posting (designs ijp_final_14 / 15). */
export default function NoticeModal({ title, message, onClose, actionLabel = 'Got it' }) {
  return (
    <Modal hideHeader title={title} width={420} onClose={onClose}>
      <div className="ijp-success ijpm-notice">
        <span className="ijp-success__icon"><CheckIcon width={44} height={44} strokeWidth={2.5} /></span>
        <h2>{title}</h2>
        <p>{message}</p>
        <button type="button" className="ijp-btn ijp-btn--primary" onClick={onClose} autoFocus>{actionLabel}</button>
      </div>
    </Modal>
  );
}
