import { createContext, useContext } from 'react';

/**
 * The dialog element to portal overlays (a select list, a tooltip) into. showModal() puts the dialog in the top layer
 * and marks everything outside its subtree inert, so an overlay portaled to document.body is unclickable. Rendering it
 * into this element keeps it inside the live subtree. Null outside a Modal.
 *
 * It sits in its own module so that Modal.tsx exports only the component (react/only-export-components).
 */
export const ModalContainerContext = createContext<HTMLDialogElement | null>(null);

export function useModalContainer() {
  return useContext(ModalContainerContext);
}
