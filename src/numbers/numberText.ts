interface TextRules {
  /** The most digits allowed after the decimal point. 0 means whole numbers only. */
  decimals: number;
  allowNegative: boolean;
}

/**
 * Reduces typed or pasted text to a number as the box may hold it: digits, at most one decimal point with at most
 * `decimals` digits after it, and a leading minus only when `allowNegative`. Currency signs, commas, percent signs,
 * spaces and letters are dropped, so a pasted "$85,000" reads as 85000. A lone "-" or "." is kept so a number can be
 * typed left to right. Digits past `decimals` are cut, so a pasted 85000.50 into a whole-number box reads as 85000.
 */
export function sanitizeNumberText(raw: string, { decimals, allowNegative }: TextRules): string {
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const sign = allowNegative && cleaned.startsWith('-') ? '-' : '';
  const [whole, fraction] = cleaned.replace(/-/g, '').split('.');
  return decimals > 0 && fraction !== undefined ? `${sign}${whole}.${fraction.slice(0, decimals)}` : sign + whole;
}

/** The number the text stands for. Empty text, a lone "-" or ".", and anything too large to be finite are blank. */
export function parseNumberText(text: string, allowBlank: boolean): number | null {
  const number = text === '' || text === '-' || text === '.' || text === '-.' ? NaN : Number(text);
  if (Number.isFinite(number)) return number;
  return allowBlank ? null : 0;
}
