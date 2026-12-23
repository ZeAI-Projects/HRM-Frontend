import { useEffect, useId, useRef } from 'react';
import { CloseIcon } from './icons';

/** Accessible modal shell: Esc / backdrop close, scroll lock, focus on open. */
export default function Modal({ title, subtitle, headerActions, onClose, children, footer, width = 880, hideHeader = false, closeOnBackdrop = true, className = "", overlayClassName = "" }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className={`ijp-overlay ${overlayClassName}`.trim()} onMouseDown={(e) => closeOnBackdrop && e.target === e.currentTarget && onClose?.()}>
      <div className={`ijp-modal ${className}`.trim()} style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-labelledby={hideHeader ? undefined : titleId} aria-label={hideHeader ? title : undefined} tabIndex={-1} ref={ref}>
        {!hideHeader && (
          <header className="ijp-modal__header">
            <div>
              <h2 id={titleId} className="ijp-modal__title">{title}</h2>
              {subtitle && <p className="ijp-modal__subtitle">{subtitle}</p>}
            </div>
            <div className="ijp-modal__head-actions">
              {headerActions}
              <button type="button" className="ijp-icon-btn ijp-icon-btn--round" onClick={onClose} aria-label="Close">
                <CloseIcon />
              </button>
            </div>
          </header>
        )}
        <div className="ijp-modal__body">{children}</div>
        {footer && <footer className="ijp-modal__footer">{footer}</footer>}
      </div>
    </div>
  );
}
