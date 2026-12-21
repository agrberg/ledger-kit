import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Longer explanation. An info button after the label opens it in a popover on click, Enter, or Space. Hovering or focusing the control does not open it. */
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
  const labelWrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const outside =
        event instanceof KeyboardEvent ? event.key === 'Escape' : !labelWrap.current?.contains(event.target as Node);
      if (outside) setOpen(false);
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
          <label className="field__label" htmlFor={controlId}>
            {label}
          </label>
          <button
            type="button"
            className="help-button"
            aria-label={typeof label === 'string' ? `About ${label}` : 'About this field'}
            aria-expanded={open}
            aria-controls={helpId}
            onClick={() => setOpen((current) => !current)}
          />
          <p className="popover field__help" id={helpId} hidden={!open}>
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
