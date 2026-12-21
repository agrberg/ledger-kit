import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberInput } from '../src/index.ts';

type Props = Partial<React.ComponentProps<typeof NumberInput>>;

function setup(props: Props = {}) {
  const onValue = vi.fn();
  const view = render(<NumberInput aria-label="Amount" value={props.value ?? null} onValue={onValue} {...props} />);
  return { onValue, input: screen.getByLabelText('Amount') as HTMLInputElement, view };
}

describe('typing', () => {
  it('accepts digits and ignores letters', async () => {
    const { input, onValue } = setup();
    await userEvent.type(input, '1a2b3');
    expect(input).toHaveValue('123');
    expect(onValue).toHaveBeenLastCalledWith(123);
  });

  it('limits the digits after the decimal point', async () => {
    const { input, onValue } = setup({ decimals: 2 });
    await userEvent.type(input, '123.456');
    expect(input).toHaveValue('123.45');
    expect(onValue).toHaveBeenLastCalledWith(123.45);
  });

  it('allows three places for a rate', async () => {
    const { input } = setup({ decimals: 3 });
    await userEvent.type(input, '4.0129');
    expect(input).toHaveValue('4.012');
  });

  it('does not accept a decimal point in a whole-number box', async () => {
    const { input } = setup();
    await userEvent.type(input, '12.5');
    expect(input).toHaveValue('125');
  });

  it('reads a pasted amount with a currency sign and commas', async () => {
    const { input, onValue } = setup();
    await userEvent.click(input);
    await userEvent.paste('$85,000');
    expect(input).toHaveValue('85000');
    expect(onValue).toHaveBeenLastCalledWith(85000);
  });

  it('keeps "5." while typing and shows 5 after the box loses focus', async () => {
    function Harness() {
      const [value, setValue] = useState<number | null>(null);
      return <NumberInput aria-label="Amount" value={value} onValue={setValue} decimals={2} allowBlank />;
    }
    render(<Harness />);
    const input = screen.getByLabelText('Amount');
    await userEvent.type(input, '5.');
    expect(input).toHaveValue('5.');
    await userEvent.tab();
    expect(input).toHaveValue('5');
  });
});

describe('negative numbers', () => {
  it('drops a typed minus by default', async () => {
    const { input, onValue } = setup();
    await userEvent.type(input, '-5');
    expect(input).toHaveValue('5');
    expect(onValue).toHaveBeenLastCalledWith(5);
  });

  it('accepts a leading minus when allowed, and holds a lone minus while the number is typed', async () => {
    const { input, onValue } = setup({ allowNegative: true });
    await userEvent.type(input, '-');
    expect(input).toHaveValue('-');
    await userEvent.type(input, '500');
    expect(input).toHaveValue('-500');
    expect(onValue).toHaveBeenLastCalledWith(-500);
  });
});

describe('blank', () => {
  it('reports null for an empty box when blank is allowed', async () => {
    const { input, onValue } = setup({ value: 5, allowBlank: true });
    await userEvent.clear(input);
    expect(onValue).toHaveBeenLastCalledWith(null);
  });

  it('reports 0 for an empty box otherwise', async () => {
    const { input, onValue } = setup({ value: 5 });
    await userEvent.clear(input);
    expect(onValue).toHaveBeenLastCalledWith(0);
  });
});

describe('outside changes', () => {
  it('shows a new value from outside', () => {
    const { view } = setup({ value: 1 });
    view.rerender(<NumberInput aria-label="Amount" value={250} onValue={() => {}} />);
    expect(screen.getByLabelText('Amount')).toHaveValue('250');
  });

  it('keeps a typed "-" when the value stays 0', async () => {
    function Harness() {
      const [value, setValue] = useState<number | null>(0);
      return <NumberInput aria-label="Amount" value={value} onValue={setValue} allowNegative />;
    }
    render(<Harness />);
    const input = screen.getByLabelText('Amount');
    await userEvent.clear(input);
    await userEvent.type(input, '-');
    expect(input).toHaveValue('-');
  });
});

describe('keyboard and affixes', () => {
  it.each([
    ['whole numbers', {}, 'numeric'],
    ['decimals', { decimals: 2 }, 'decimal'],
    ['negatives', { allowNegative: true }, 'text'],
  ] as const)('asks the phone for the right keyboard for %s', (_name, props, mode) => {
    expect(setup(props).input).toHaveAttribute('inputmode', mode);
  });

  it('shows a prefix and a suffix beside the number without putting them in the value', async () => {
    const { input, onValue } = setup({ prefix: '$', suffix: '%', decimals: 2 });
    expect(screen.getByText('$')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
    await userEvent.type(input, '7');
    expect(input).toHaveValue('7');
    expect(onValue).toHaveBeenLastCalledWith(7);
  });

  it('renders a bare input, with no wrapper, when there is no affix', () => {
    const { view, input } = setup();
    expect(view.container.querySelector('.number-input')).toBeNull();
    expect(input.parentElement).toBe(view.container);
  });

  it('wraps the input only when there is an affix', () => {
    const { view, input } = setup({ prefix: '$' });
    expect(input.parentElement).toHaveClass('number-input');
    expect(view.container.querySelectorAll('.number-input__affix')).toHaveLength(1);
  });
});
