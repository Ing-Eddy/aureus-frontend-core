import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The popups opened from inside one panel: the element they are portaled to, and whether one of
 * them is open, so the modal leaves the first Escape or outside press to it.
 */
export function useModalPopups() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const openAtPressRef = useRef(false);

  // Base UI marks an open popup with `data-open`.
  const isOpen = useCallback(() => Boolean(container?.querySelector("[data-open]")), [container]);

  // A popup closes on the press itself, before the modal is asked about it. A capture listener on
  // `window` runs before any listener on the document, so it still sees the popup open.
  useEffect(() => {
    if (!container) return;
    const record = () => {
      openAtPressRef.current = isOpen();
    };
    window.addEventListener("pointerdown", record, true);
    return () => window.removeEventListener("pointerdown", record, true);
  }, [container, isOpen]);

  const wasOpenAtPress = useCallback(() => openAtPressRef.current, []);

  return { container, setContainer, isOpen, wasOpenAtPress };
}

export type ModalPopups = ReturnType<typeof useModalPopups>;
