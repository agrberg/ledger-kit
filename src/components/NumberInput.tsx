import { useState, type InputHTMLAttributes } from 'react';
import { parseNumberText, sanitizeNumberText } from '../numbers/numberText.ts';

interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type' | 'inputMode' | 'prefix'
> {
  /** The number, or null for a blank box when `allowBlank` is on. */
  value: number | null;
  onValue: (value: number | null) => void;
  /** The most digits after the decimal point: 0 for whole numbers (the default), 2 for money, 3 for a rate. */
  decimals?: number;
  /** Lets the box start with a minus, such as for a loss. Off by default. */
  allowNegative?: boolean;
  /** Lets the box be empty, reported as null. Otherwise empty reads as 0. */
  allowBlank?: boolean;
  /** Shown inside the box before the number, such as "$". Not part of the value. */
  prefix?: string;
  /** Shown inside the box after the number, such as "%". Not part of the value. */
  suffix?: string;
}

const show = (value: number | null): string => (value === null ? '' : String(value));

/**
 * A text box that holds only a number. What the person typed is kept ("5." stays "5." until they leave the box) and
 * each valid number is reported as they type. The number pad shows on a phone, except when a minus is allowed, because
 * iOS's number pad has no minus key.
 */
export function NumberInput({
  value,
  onValue,
  decimals = 0,
  allowNegative = false,
  allowBlank = false,
  prefix,
  suffix,
  className,
  style,
  onBlur,
  ...rest
}: NumberInputProps) {
  const [text, setText] = useState(show(value));

  // Re-sync the box when the value or the blank rule changes from outside, but keep what the person typed if it already
  // reads as that value. Adjusting state during render avoids an extra committed render with stale text.
  const [synced, setSynced] = useState({ value, allowBlank });
  if (synced.value !== value || synced.allowBlank !== allowBlank) {
    setSynced({ value, allowBlank });
    if (parseNumberText(text, allowBlank) !== value) setText(show(value));
  }

  const inputMode = allowNegative ? 'text' : decimals > 0 ? 'decimal' : 'numeric';
  // Inline, so it outranks the Field's own input padding. The affix is as wide as its characters, plus room either side.
  const padding = {
    ...(prefix && { paddingLeft: `calc(${prefix.length}ch + 0.9rem)` }),
    ...(suffix && { paddingRight: `calc(${suffix.length}ch + 0.9rem)` }),
  };

  const input = (
    <input
      {...rest}
      className={className}
      style={{ ...padding, ...style }}
      type="text"
      inputMode={inputMode}
      value={text}
      onChange={(event) => {
        const cleaned = sanitizeNumberText(event.target.value, { decimals, allowNegative });
        setText(cleaned);
        onValue(parseNumberText(cleaned, allowBlank));
      }}
      onBlur={(event) => {
        setText(show(value));
        onBlur?.(event);
      }}
    />
  );
  // Without an affix the input stands alone, so a table cell or flex row lays it out as it would any input.
  if (!prefix && !suffix) return input;

  return (
    <span className="number-input">
      {prefix && <span className="number-input__affix number-input__affix--prefix">{prefix}</span>}
      {input}
      {suffix && <span className="number-input__affix number-input__affix--suffix">{suffix}</span>}
    </span>
  );
}
