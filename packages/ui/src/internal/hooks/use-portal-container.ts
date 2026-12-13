import { createContext, useContext } from "react";

/**
 * Where the popups of the components inside an overlay panel are portaled. A popup left in `<body>`
 * is outside a modal panel: it gets no pointer events, focus or scrolling.
 *
 * - `undefined` (no provider): not inside a panel, so the primitive portals to `<body>`.
 * - `null`: inside a panel whose container is not mounted yet. The primitive waits for it.
 * - an element: the popup is rendered there.
 */
export const PortalContainerContext = createContext<HTMLElement | null | undefined>(undefined);

/** The `container` for a popup's portal. */
export function usePortalContainer(): HTMLElement | null | undefined {
  return useContext(PortalContainerContext);
}
