import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "@/assets/icons";

interface AttendanceToastProps {
  message: string;
  onDismiss: () => void;
}

export function AttendanceToast({ message, onDismiss }: AttendanceToastProps) {
  useEffect(() => {
    const timeoutId = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [onDismiss]);

  return (
    <div className="attendance-toast" role="status" aria-live="polite">
      <span className="attendance-toast__icon" aria-hidden="true">
        <CheckIcon width={12} height={12} />
      </span>
      <span className="attendance-toast__content">
        <span className="attendance-toast__title">Success</span>
        <span className="attendance-toast__message">{message}</span>
      </span>
      <button
        type="button"
        className="attendance-toast__dismiss"
        aria-label="Dismiss attendance confirmation"
        onClick={onDismiss}
      >
        <CloseIcon width={12} height={12} />
      </button>
    </div>
  );
}
