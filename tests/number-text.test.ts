import { describe, expect, it } from 'vitest';
import { parseNumberText, sanitizeNumberText } from '../src/index.ts';

const whole = { decimals: 0, allowNegative: false };
const money = { decimals: 2, allowNegative: false };
const signed = { decimals: 2, allowNegative: true };

describe('sanitizeNumberText', () => {
  it('keeps digits and drops everything else', () => {
    expect(sanitizeNumberText('12a3b', whole)).toBe('123');
    expect(sanitizeNumberText('  4 5 ', whole)).toBe('45');
  });

  it('reads a pasted amount with a currency sign, commas or a percent sign', () => {
    expect(sanitizeNumberText('$85,000', whole)).toBe('85000');
    expect(sanitizeNumberText('4.012%', { decimals: 3, allowNegative: false })).toBe('4.012');
  });

  it('allows at most the given number of digits after one decimal point', () => {
    expect(sanitizeNumberText('123.456', money)).toBe('123.45');
    expect(sanitizeNumberText('123.456', { decimals: 3, allowNegative: false })).toBe('123.456');
    expect(sanitizeNumberText('1.2.3', money)).toBe('1.2');
  });

  it('keeps a trailing or leading point so a number can be typed left to right', () => {
    expect(sanitizeNumberText('5.', money)).toBe('5.');
    expect(sanitizeNumberText('.', money)).toBe('.');
    expect(sanitizeNumberText('.5', money)).toBe('.5');
  });

  it('cuts a fraction from a whole-number box and ignores a typed point', () => {
    expect(sanitizeNumberText('85000.50', whole)).toBe('85000');
    expect(sanitizeNumberText('.', whole)).toBe('');
  });

  it('drops the minus unless negatives are allowed', () => {
    expect(sanitizeNumberText('-5', money)).toBe('5');
    expect(sanitizeNumberText('-5', signed)).toBe('-5');
  });

  it('keeps a lone minus and only a leading one when negatives are allowed', () => {
    expect(sanitizeNumberText('-', signed)).toBe('-');
    expect(sanitizeNumberText('5-3', signed)).toBe('53');
    expect(sanitizeNumberText('--5', signed)).toBe('-5');
  });
});

describe('parseNumberText', () => {
  it('reads whole and decimal text', () => {
    expect(parseNumberText('123', false)).toBe(123);
    expect(parseNumberText('5.', false)).toBe(5);
    expect(parseNumberText('.5', false)).toBe(0.5);
    expect(parseNumberText('-12.5', true)).toBe(-12.5);
  });

  it.each(['', '-', '.', '-.'])('treats %j as blank', (text) => {
    expect(parseNumberText(text, true)).toBeNull();
    expect(parseNumberText(text, false)).toBe(0);
  });

  it('treats a number too large to be finite as blank', () => {
    expect(parseNumberText('9'.repeat(400), true)).toBeNull();
    expect(parseNumberText('9'.repeat(400), false)).toBe(0);
  });
});
