import { useEffect, useState, type ReactNode } from 'react';
import { ModalContainerContext } from './modal-context.ts';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** id of the element labelling the dialog, for aria-labelledby. */
  labelledBy?: string;
  className?: string;
  /** A fixed region pinned to the top, such as a title and a close button. */
  header?: ReactNode;
  /** A fixed region pinned to the bottom, such as an action row. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * A modal on the native dialog element's showModal(). The browser supplies the top layer, the backdrop, focus trapping,
 * an inert background, and Esc to close. A backdrop click does not close it, because there is no native light-dismiss.
 * The only bridge to React is syncing the imperative open and close with the `open` prop.
 *
 * With a header or footer the body scrolls between two fixed regions. With neither, the children sit in the dialog.
 */
export function Modal({ open, onClose, labelledBy, className, header, footer, children }: ModalProps) {
  // State rather than a ref, so the container context updates once the dialog mounts.
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open, dialog]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const regions = header !== undefined || footer !== undefined;
  const classes = ['dialog', regions && 'dialog--regions', className].filter(Boolean).join(' ');

  return (
    <dialog ref={setDialog} aria-labelledby={labelledBy} onClose={onClose} className={classes}>
      <ModalContainerContext.Provider value={dialog}>
        {regions ? (
          <>
            {header && <div className="dialog__header">{header}</div>}
            <div className="dialog__body">{children}</div>
            {footer && <div className="dialog__footer">{footer}</div>}
          </>
        ) : (
          children
        )}
      </ModalContainerContext.Provider>
    </dialog>
  );
}
