import type { Ref } from "react";

/**
 * Where the popups of the panel's content are portaled, so the modal's pointer rules, focus trap
 * and scroll lock treat them as part of it. It takes no part in the panel's flex layout (a normal
 * child would add its gap), and Vaul reads `data-vaul-no-drag` from any ancestor, so scrolling a
 * popup never drags the drawer.
 */
export function ModalPortalContainer({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-slot="modal-portal-container"
      data-vaul-no-drag=""
      className="absolute top-0 left-0"
    />
  );
}
