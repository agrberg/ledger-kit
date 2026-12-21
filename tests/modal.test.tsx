import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Modal, useModalContainer } from '../src/index.ts';

afterEach(() => {
  document.body.style.overflow = '';
});

const dialogElement = () => document.querySelector('dialog') as HTMLDialogElement;

test('opening and closing follows the open prop', () => {
  const { rerender } = render(
    <Modal open={false} onClose={() => {}}>
      <p>Body</p>
    </Modal>,
  );
  expect(dialogElement().open).toBe(false);
  rerender(
    <Modal open onClose={() => {}}>
      <p>Body</p>
    </Modal>,
  );
  expect(dialogElement().open).toBe(true);
  expect(screen.getByText('Body')).toBeInTheDocument();
  rerender(
    <Modal open={false} onClose={() => {}}>
      <p>Body</p>
    </Modal>,
  );
  expect(dialogElement().open).toBe(false);
});

test('the native close event calls onClose once', () => {
  const onClose = vi.fn();
  render(
    <Modal open onClose={onClose}>
      <p>x</p>
    </Modal>,
  );
  dialogElement().dispatchEvent(new Event('close'));
  expect(onClose).toHaveBeenCalledOnce();
});

test('body scroll is locked while open and restored on close', () => {
  document.body.style.overflow = 'scroll';
  const { rerender } = render(
    <Modal open onClose={() => {}}>
      <p>x</p>
    </Modal>,
  );
  expect(document.body.style.overflow).toBe('hidden');
  rerender(
    <Modal open={false} onClose={() => {}}>
      <p>x</p>
    </Modal>,
  );
  expect(document.body.style.overflow).toBe('scroll');
});

test('a closed modal leaves the page scroll alone', () => {
  document.body.style.overflow = 'scroll';
  render(
    <Modal open={false} onClose={() => {}}>
      <p>x</p>
    </Modal>,
  );
  expect(document.body.style.overflow).toBe('scroll');
});

test('without a header or footer the children sit directly in the dialog, and the aria label is set', () => {
  render(
    <Modal open onClose={() => {}} labelledBy="title">
      <h2 id="title">Title</h2>
    </Modal>,
  );
  const dialog = dialogElement();
  expect(dialog).toHaveClass('dialog');
  expect(dialog).not.toHaveClass('dialog--regions');
  expect(dialog.querySelector('.dialog__body')).toBeNull();
  expect(dialog).toHaveAttribute('aria-labelledby', 'title');
});

test('a header or footer puts the children in a scrolling body between fixed regions', () => {
  render(
    <Modal open onClose={() => {}} header={<h2>Head</h2>} footer={<button type="button">Done</button>}>
      <p>Middle</p>
    </Modal>,
  );
  const dialog = dialogElement();
  expect(dialog).toHaveClass('dialog--regions');
  expect(dialog.querySelector('.dialog__header')).toHaveTextContent('Head');
  expect(dialog.querySelector('.dialog__body')).toHaveTextContent('Middle');
  expect(dialog.querySelector('.dialog__footer')).toHaveTextContent('Done');
});

test('a footer alone gets no header region', () => {
  render(
    <Modal open onClose={() => {}} footer={<span>Foot</span>}>
      <p>Middle</p>
    </Modal>,
  );
  expect(dialogElement().querySelector('.dialog__header')).toBeNull();
  expect(dialogElement().querySelector('.dialog__footer')).not.toBeNull();
});

function Probe() {
  const container = useModalContainer();
  return <p>{container ? container.tagName : 'none'}</p>;
}

test('a child can find the dialog to portal overlays into, and outside a modal there is none', () => {
  const { unmount } = render(
    <Modal open onClose={() => {}}>
      <Probe />
    </Modal>,
  );
  expect(screen.getByText('DIALOG')).toBeInTheDocument();
  unmount();
  render(<Probe />);
  expect(screen.getByText('none')).toBeInTheDocument();
});
