export function LoadingRows({ rows = 6, cols = 6 }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} className="ijp-skeleton-row" aria-hidden="true">
      {Array.from({ length: cols }, (_, c) => (
        <td key={c}><span className="ijp-skeleton" /></td>
      ))}
    </tr>
  ));
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="ijp-state" role="status">
      <p className="ijp-state__title">{title}</p>
      {message && <p className="ijp-state__msg">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="ijp-state ijp-state--error" role="alert">
      <p className="ijp-state__title">Unable to load data</p>
      <p className="ijp-state__msg">{message}</p>
      {onRetry && <button type="button" className="ijp-btn ijp-btn--soft" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function InlineLoading({ label = 'Loading…' }) {
  return <p className="ijp-inline-loading" role="status">{label}</p>;
}
