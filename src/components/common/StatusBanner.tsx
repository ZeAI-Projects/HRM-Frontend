import { CloseIcon } from "@/assets/icons";

interface StatusBannerProps {
  tone?: "info" | "success" | "error";
  message: string;
  onDismiss?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export function StatusBanner({
  tone = "info",
  message,
  onDismiss,
  actionLabel,
  onAction,
}: StatusBannerProps) {
  const role = tone === "error" ? "alert" : "status";

  return (
    <div className={`status-banner status-banner--${tone}`} role={role}>
      <span>{message}</span>
      <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
        {actionLabel && onAction && (
          <button type="button" className="btn-soft" onClick={onAction}>
            {actionLabel}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="btn-soft"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            style={{ width: 28, height: 28, padding: 0 }}
          >
            <CloseIcon width={14} height={14} />
          </button>
        )}
      </div>
    </div>
  );
}
