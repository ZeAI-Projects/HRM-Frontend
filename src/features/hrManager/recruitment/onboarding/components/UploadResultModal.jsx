import Modal from '@/features/recruitment/ijp/components/Modal';

const SHOWN = 5;

/** Summary after a CSV upload: how many rows were saved and why the others were skipped. */
export default function UploadResultModal({ result, onClose }) {
  const { added, skipped } = result;
  return (
    <Modal
      title="Upload complete"
      width={520}
      onClose={onClose}
      footer={<button type="button" className="ijp-btn ijp-btn--primary" onClick={onClose} autoFocus>Got it</button>}
    >
      <p className="onb-result__line">
        <strong>{added}</strong> {added === 1 ? 'record was' : 'records were'} added
        {skipped.length > 0 && <> and <strong>{skipped.length}</strong> {skipped.length === 1 ? 'row was' : 'rows were'} skipped</>}.
      </p>
      {skipped.length > 0 && (
        <ul className="onb-result__list">
          {skipped.slice(0, SHOWN).map((s) => <li key={s.line}>Row {s.line}: {s.reason}</li>)}
          {skipped.length > SHOWN && <li>…and {skipped.length - SHOWN} more.</li>}
        </ul>
      )}
    </Modal>
  );
}
