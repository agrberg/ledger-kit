import { useEffect, useId, useRef, useState, type FocusEventHandler, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  onFocus?: FocusEventHandler;
  onBlur?: FocusEventHandler;
}

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Longer explanation, shown in a popover when the label is hovered or clicked or the control is focused. */
  help?: ReactNode;
  error?: ReactNode;
  /** Renders the control. Spread the props it receives onto the input or select. */
  children: (control: ControlProps) => ReactNode;
}

/** A label, a control, a hint, a help popover, and an error, wired together with ids. */
export function Field({ label, hint, help, error, children }: FieldProps) {
  const controlId = useId();
  const hintId = `${controlId}-hint`;
  const helpId = `${controlId}-help`;
  const errorId = `${controlId}-error`;
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !wrap.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [open]);

  const describedBy = [hint ? hintId : null, help ? helpId : null, error ? errorId : null].filter(Boolean).join(' ');
  const controlHasFocus = () => document.activeElement?.id === controlId;
  return (
    <div className="field" ref={wrap}>
      {help ? (
        <div className="field__label-wrap">
          <label
            className="field__label field__label--help"
            htmlFor={controlId}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => !controlHasFocus() && setOpen(false)}
            onClick={() => setOpen(true)}
          >
            {label}
          </label>
          <p className="popover field__help" id={helpId} role="tooltip" hidden={!open}>
            {help}
          </p>
        </div>
      ) : (
        <label className="field__label" htmlFor={controlId}>
          {label}
        </label>
      )}
      {children({
        id: controlId,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(error ? { 'aria-invalid': true as const } : {}),
        ...(help ? { onFocus: () => setOpen(true), onBlur: () => setOpen(false) } : {}),
      })}
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

interface FieldGroupProps {
  hint?: ReactNode;
  /** Renders the controls. Pass `hintId` to each control's `aria-describedby`. */
  children: (hintId: string) => ReactNode;
}

/** Several controls in one cell of the form, with one shared hint. */
export function FieldGroup({ hint, children }: FieldGroupProps) {
  const hintId = `${useId()}-hint`;
  return (
    <div className="field">
      {children(hintId)}
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
