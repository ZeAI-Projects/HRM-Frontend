import { useEffect } from "react";

const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

/** A dialog that sits on a full-screen fixed backdrop (not a small filter popover). */
function isBackdropModal(dialog: HTMLElement): boolean {
  const backdrop = dialog.parentElement;
  if (!backdrop) return false;
  if (getComputedStyle(backdrop).position !== "fixed") return false;
  const rect = backdrop.getBoundingClientRect();
  return rect.width >= window.innerWidth * 0.95 && rect.height >= window.innerHeight * 0.95;
}

function openModals(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(DIALOG_SELECTOR)).filter(isBackdropModal);
}

/** The element inside the popup that actually scrolls (the largest overflowing one). */
function findScroller(dialog: HTMLElement): HTMLElement | null {
  const candidates = [dialog, ...Array.from(dialog.querySelectorAll<HTMLElement>("*"))].filter(
    (el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1,
  );
  return candidates.sort((a, b) => b.clientHeight - a.clientHeight)[0] ?? null;
}

/**
 * While a popup is open:
 *  - the page behind it does not scroll, and
 *  - the mouse wheel / trackpad also scrolls the popup when the pointer is over the dimmed backdrop,
 *    so the popup card can always be scrolled up and down.
 */
export function useModalScrollAssist(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;

    const body = document.body;
    const originalOverflow = body.style.overflow;
    let locked = false;

    const syncLock = () => {
      const shouldLock = openModals().length > 0;
      if (shouldLock === locked) return;
      locked = shouldLock;
      body.style.overflow = shouldLock ? "hidden" : originalOverflow;
    };

    const onWheel = (event: WheelEvent) => {
      const modals = openModals();
      const dialog = modals[modals.length - 1];
      if (!dialog) return;
      const target = event.target as Node | null;
      if (target && dialog.contains(target)) return; // the card handles its own scrolling
      const scroller = findScroller(dialog);
      event.preventDefault();
      scroller?.scrollBy({ top: event.deltaY });
    };

    const observer = new MutationObserver(syncLock);
    observer.observe(body, { childList: true, subtree: true });
    document.addEventListener("wheel", onWheel, { passive: false });
    syncLock();

    return () => {
      observer.disconnect();
      document.removeEventListener("wheel", onWheel);
      body.style.overflow = originalOverflow;
    };
  }, [enabled]);
}
