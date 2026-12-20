import { useId, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Renders the control. Spread the props it receives onto the input or select. */
  children: (control: ControlProps) => ReactNode;
}

/** A label, a control, a hint, and an error, wired together with ids. */
export function Field({ label, hint, error, children }: FieldProps) {
  const controlId = useId();
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label className="field__label" htmlFor={controlId}>
        {label}
      </label>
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
