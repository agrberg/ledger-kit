import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Longer explanation, shown in a popover when the label is hovered or clicked. Focusing the control does not open it. */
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
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const labelWrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const outside =
        event instanceof KeyboardEvent ? event.key === 'Escape' : !labelWrap.current?.contains(event.target as Node);
      if (outside) {
        setHovered(false);
        setPinned(false);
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
  return (
    <div className="field">
      {help ? (
        <div className="field__label-wrap" ref={labelWrap}>
          <label
            className="field__label field__label--help"
            htmlFor={controlId}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => setPinned(true)}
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
