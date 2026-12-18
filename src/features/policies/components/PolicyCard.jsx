import { EditIcon, TrashIcon } from "@/assets/icons";
import PolicyDocumentIcon from "./PolicyDocumentIcon";

export default function PolicyCard({
  policy,
  onView,
  canManage = false,
  onEdit,
  onDelete,
}) {
  const documentCount = policy.documents.length;
  const documentLabel = (
    <strong>
      {documentCount} {documentCount === 1 ? "document" : "documents"}
    </strong>
  );
  const viewButton = (
    <button
      type="button"
      className="policy-card__view"
      onClick={onView}
      aria-label={`View details for ${policy.title}`}
    >
      View Policy Details
    </button>
  );

  return (
    <article className="policy-card">
      <div className="policy-card__heading">
        <span className="policy-document-icon" aria-hidden="true">
          <PolicyDocumentIcon />
        </span>
        <h2>{policy.title}</h2>
      </div>
      <p className="policy-card__description">{policy.description}</p>
      {canManage ? (
        <div className="policy-card__footer policy-card__footer--manage">
          {documentLabel}
          <div className="policy-card__actions">
            {viewButton}
            <button
              type="button"
              className="policy-card__icon-btn"
              onClick={onEdit}
              aria-label={`Edit ${policy.title}`}
            >
              <EditIcon />
            </button>
            <button
              type="button"
              className="policy-card__icon-btn policy-card__icon-btn--danger"
              onClick={onDelete}
              aria-label={`Delete ${policy.title}`}
            >
              <TrashIcon />
            </button>
          </div>
        </div>
      ) : (
        <div className="policy-card__footer">
          {documentLabel}
          {viewButton}
        </div>
      )}
    </article>
  );
}
