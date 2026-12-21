import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import {
  CopyButton,
  Field,
  FieldGroup,
  LineRow,
  PartHeader,
  ResultStamp,
  SiteHeader,
  ThemeToggle,
  THEME_KEY,
} from '../src/index.ts';

afterEach(() => {
  delete document.documentElement.dataset.theme;
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('PartHeader labels the part and titles the section', () => {
  render(<PartHeader part="II" title="Saved scenarios" />);
  expect(screen.getByRole('heading', { level: 2, name: 'Saved scenarios' })).toHaveClass('part-header__title');
  expect(screen.getByText('Part II')).toHaveClass('part-header__label');
});

test('Field connects the label, hint, and error to the control', () => {
  render(
    <Field label="Wages ($)" hint="Before tax." error="Enter a number.">
      {(control) => <input {...control} />}
    </Field>,
  );
  const input = screen.getByLabelText('Wages ($)');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Before tax. Enter a number.');
});

test('Field without a hint or error adds no aria-describedby and does not mark the control invalid', () => {
  render(<Field label="Name">{(control) => <input {...control} />}</Field>);
  const input = screen.getByLabelText('Name');
  expect(input).not.toHaveAttribute('aria-describedby');
  expect(input).not.toHaveAttribute('aria-invalid');
});

test('FieldGroup passes one hint id to its controls', () => {
  render(
    <FieldGroup hint="Both apply to interest.">
      {(hintId) => (
        <>
          <input aria-label="Rate" aria-describedby={hintId} />
          <input aria-label="Cap" aria-describedby={hintId} />
        </>
      )}
    </FieldGroup>,
  );
  expect(screen.getByLabelText('Rate')).toHaveAccessibleDescription('Both apply to interest.');
  expect(screen.getByLabelText('Cap')).toHaveAccessibleDescription('Both apply to interest.');
});

test('LineRow shows the number, the label, and the value', () => {
  const { container } = render(<LineRow number="3" label="Tax" value="$1,200" />);
  expect(container.querySelector('.line-row__number')).toHaveTextContent('3');
  expect(container.querySelector('.line-row__value')).toHaveTextContent('$1,200');
});

test('ResultStamp announces its word, hides its icon, and takes its tone from the prop', () => {
  render(<ResultStamp tone="fail" word="FAILS" icon="✗" margin="0.4 points over." />);
  const stamp = screen.getByRole('status');
  expect(stamp).toHaveClass('stamp', 'stamp--fail');
  expect(stamp).toHaveTextContent('FAILS');
  expect(screen.getByText('✗')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('0.4 points over.')).toHaveClass('stamp__margin');
});

test('SiteHeader renders its heading, its subtitle, and a nav only when given links', () => {
  const { rerender } = render(<SiteHeader heading="Calculator" subtitle="Not an IRS form." />);
  expect(screen.getByRole('heading', { level: 1, name: 'Calculator' })).toBeInTheDocument();
  expect(screen.getByText('Not an IRS form.')).toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  rerender(
    <SiteHeader heading="Calculator">
      <a href="/source">Source</a>
    </SiteHeader>,
  );
  expect(screen.getByRole('navigation', { name: 'Site' })).toContainElement(
    screen.getByRole('link', { name: 'Source' }),
  );
});

test('ThemeToggle starts from the system theme, applies the other theme on click, and remembers it', async () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole('button', { name: 'Light mode' }));
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(window.localStorage.getItem(THEME_KEY)).toBe('light');
  expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument();
});

test('ThemeToggle prefers the theme already applied to the page over the system theme', () => {
  document.documentElement.dataset.theme = 'dark';
  render(<ThemeToggle />);
  expect(screen.getByRole('button', { name: 'Light mode' })).toBeInTheDocument();
});

test('ThemeToggle works where matchMedia is missing', () => {
  vi.stubGlobal('matchMedia', undefined);
  render(<ThemeToggle />);
  expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument();
});

function HelpField() {
  return (
    <div>
      <Field label="Local tax rate (%)" help="Taxed on interest only.">
        {(control) => <input {...control} />}
      </Field>
      <button type="button">Elsewhere</button>
    </div>
  );
}

test('Field help is a button after the label that toggles a popover, and nothing else opens it', async () => {
  const user = userEvent.setup();
  render(<HelpField />);
  const help = screen.getByText('Taxed on interest only.');
  const label = screen.getByText('Local tax rate (%)');
  const button = screen.getByRole('button', { name: 'About Local tax rate (%)' });
  expect(help).not.toBeVisible();
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByLabelText('Local tax rate (%)')).toHaveAccessibleDescription('Taxed on interest only.');

  await user.tab();
  expect(button, 'the button is the next tab stop after nothing else').toHaveFocus();
  expect(help, 'focus alone does not open it').not.toBeVisible();
  await user.tab();
  expect(screen.getByLabelText('Local tax rate (%)')).toHaveFocus();
  expect(help, 'focusing the control does not open it').not.toBeVisible();

  await user.hover(label);
  await user.hover(button);
  expect(help, 'hover does not open it').not.toBeVisible();
  await user.unhover(button);

  await user.click(label);
  expect(help, 'a label click focuses the control and leaves help closed').not.toBeVisible();

  await user.click(button);
  expect(help).toBeVisible();
  expect(button).toHaveAttribute('aria-expanded', 'true');
  await user.unhover(button);
  expect(help, 'it stays open after the pointer leaves').toBeVisible();
  await user.click(button);
  expect(help, 'a second click closes it').not.toBeVisible();

  button.focus();
  await user.keyboard('{Enter}');
  expect(help, 'Enter opens it').toBeVisible();
  await user.keyboard('{Escape}');
  expect(help, 'Escape closes it').not.toBeVisible();

  await user.click(button);
  await user.click(screen.getByLabelText('Local tax rate (%)'));
  expect(help, 'clicking into the control closes it').not.toBeVisible();

  await user.click(button);
  await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
  expect(help, 'clicking elsewhere closes it').not.toBeVisible();
});

test('Field without help has no help button and no popover', () => {
  render(<Field label="Name">{(control) => <input {...control} />}</Field>);
  expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();
  expect(screen.queryByRole('button')).toBeNull();
});

test('CopyButton reads Copied in place of its label and keeps the label as a hidden sizer', () => {
  const { rerender, container } = render(<CopyButton label="Copy link" copied={false} onClick={() => {}} />);
  expect(screen.getByRole('button', { name: 'Copy link' })).toHaveClass('button', 'button--copy');
  expect(screen.getByRole('button', { name: 'Copy link' })).not.toHaveAttribute('data-copied');
  rerender(<CopyButton label="Copy link" copied onClick={() => {}} />);
  expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Copied' })).toHaveAttribute('data-copied', 'true');
  expect(screen.getByRole('button', { name: 'Copied' })).not.toHaveAttribute('aria-pressed');
  expect(screen.queryByRole('button', { name: 'Copy link' })).toBeNull();
  expect(container.querySelector('.button__sizer')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.button__sizer')).toHaveTextContent('Copy link');
});

test('CopyButton calls onClick', async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(<CopyButton label="Copy link" copied={false} onClick={onClick} />);
  await user.click(screen.getByRole('button', { name: 'Copy link' }));
  expect(onClick).toHaveBeenCalledTimes(1);
});
