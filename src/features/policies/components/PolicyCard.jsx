import PolicyDocumentIcon from "./PolicyDocumentIcon";

export default function PolicyCard({ policy, onView }) {
  const documentCount = policy.documents.length;

  return (
    <article className="policy-card">
      <div className="policy-card__heading">
        <span className="policy-document-icon" aria-hidden="true">
          <PolicyDocumentIcon />
        </span>
        <h2>{policy.title}</h2>
      </div>
      <p className="policy-card__description">{policy.description}</p>
      <div className="policy-card__footer">
        <strong>
          {documentCount} {documentCount === 1 ? "document" : "documents"}
        </strong>
        <button
          type="button"
          className="policy-card__view"
          onClick={onView}
          aria-label={`View details for ${policy.title}`}
        >
          View Policy Details
        </button>
      </div>
    </article>
  );
}
