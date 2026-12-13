import type { Dialog as DialogPrimitive } from "radix-ui";
import { isInsideToaster } from "@/internal/utils/helpers";
import type { ModalContentProps } from "../types";
import type { ModalContextValue } from "./use-modal";
import type { ModalPopups } from "./use-modal-popups";

/** The event of `onInteractOutside` (a press or focus). */
type InteractOutsideEvent = Parameters<
  NonNullable<DialogPrimitive.DialogContentProps["onInteractOutside"]>
>[0];
/** The event of `onPointerDownOutside`. */
type PointerDownOutsideEvent = Parameters<
  NonNullable<DialogPrimitive.DialogContentProps["onPointerDownOutside"]>
>[0];

/** Radix's event type for focus moving outside the panel. */
const FOCUS_OUTSIDE = "dismissableLayer.focusOutside";

/**
 * The dismissal handlers of the panel, the same in both modes. Each `closeOn*` flag blocks only
 * its own way of closing, and the consumer's handlers run first (their `preventDefault()` wins).
 *
 * - When the primitive would close by itself, the reason is recorded and the primitive's
 *   `onOpenChange` reports it.
 * - When the drawer cannot (`closeOnSwipe={false}` makes Vaul ignore every close request, and a
 *   non-modal Vaul drawer ignores outside presses), the modal closes itself through `open`.
 * - While a popup of the panel's content is open, Escape and outside presses are the popup's.
 */
export function useModalDismiss(
  context: ModalContextValue,
  {
    onEscapeKeyDown,
    onInteractOutside,
  }: Pick<ModalContentProps, "onEscapeKeyDown" | "onInteractOutside">,
  popups: Pick<ModalPopups, "isOpen" | "wasOpenAtPress">,
) {
  const { mode, modal, closeOnEscape, closeOnOutsidePress, closeOnSwipe, setOpen, reasonRef } =
    context;
  const drawer = mode === "drawer";
  const ignoresCloses = drawer && !closeOnSwipe;
  const ignoresOutside = ignoresCloses || (drawer && !modal);

  const handleEscapeKeyDown = (event: KeyboardEvent) => {
    onEscapeKeyDown?.(event);
    if (event.defaultPrevented) return;
    // The modal is asked first, so the popup is still open: this Escape closes only the popup.
    if (popups.isOpen()) {
      event.preventDefault();
      return;
    }
    if (!closeOnEscape) {
      event.preventDefault();
      return;
    }
    if (ignoresCloses) {
      event.preventDefault();
      setOpen(false, "escape-key");
      return;
    }
    reasonRef.current = "escape-key";
  };

  const handleOutside = (event: InteractOutsideEvent) => {
    onInteractOutside?.(event);
    if (event.defaultPrevented) return;
    // Toasts float above the modal: using one is not leaving it.
    if (isInsideToaster(event.target)) {
      event.preventDefault();
      return;
    }
    const target = event.target as Node | null;
    // The trigger toggles the modal itself; closing here would reopen it on click.
    if (target && context.triggerRef.current?.contains(target)) {
      event.preventDefault();
      return;
    }
    // This press closed a popup of the panel; the next one is the modal's.
    if (event.type !== FOCUS_OUTSIDE && popups.wasOpenAtPress()) {
      event.preventDefault();
      return;
    }
    if (!closeOnOutsidePress) {
      event.preventDefault();
      return;
    }
    if (ignoresOutside) {
      event.preventDefault();
      setOpen(false, "outside-press");
      return;
    }
    reasonRef.current = "outside-press";
  };

  // Radix calls `onPointerDownOutside` and then `onInteractOutside` for the same press; the
  // consumer's `onInteractOutside` is called once, from the first. Vaul prevents outside presses
  // of a non-modal drawer after `onPointerDownOutside`, so the decision must be made there.
  const handlePointerDownOutside = (event: PointerDownOutsideEvent) => handleOutside(event);
  const handleInteractOutside = (event: InteractOutsideEvent) => {
    if (event.type === FOCUS_OUTSIDE) handleOutside(event);
  };

  /** The primitive's own close requests: Escape, outside press, or dragging the drawer. */
  const handlePrimitiveOpenChange = (next: boolean) => {
    if (next) return;
    const reason = reasonRef.current ?? (drawer ? "swipe" : "outside-press");
    reasonRef.current = null;
    setOpen(false, reason);
  };

  return {
    onEscapeKeyDown: handleEscapeKeyDown,
    onPointerDownOutside: handlePointerDownOutside,
    onInteractOutside: handleInteractOutside,
    onPrimitiveOpenChange: handlePrimitiveOpenChange,
  };
}
