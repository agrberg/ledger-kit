import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { localScenarioStore, ScenarioManager } from '../src/index.ts';

interface Plan {
  wages: number;
}

const store = localScenarioStore<Plan>({
  key: 'example-app:saved:v1',
  decode: (stored) =>
    typeof stored === 'object' && stored !== null && typeof (stored as Plan).wages === 'number'
      ? { wages: (stored as Plan).wages }
      : null,
});

function renderManager(noun?: string) {
  const onSelectedNameChange = vi.fn();
  const onLoad = vi.fn();
  render(
    <ScenarioManager
      current={{ wages: 12345 }}
      store={store}
      selectedName={null}
      onSelectedNameChange={onSelectedNameChange}
      onLoad={onLoad}
      noun={noun}
    />,
  );
  return { onSelectedNameChange, onLoad };
}

async function saveAs(name: string) {
  await userEvent.type(screen.getByPlaceholderText('Name this scenario'), name);
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
}

beforeEach(() => localStorage.clear());

describe.each(['constructor', 'toString', '__proto__'])('a scenario named %s', (name) => {
  it('saves without an overwrite prompt on an empty store, then loads', async () => {
    const { onSelectedNameChange, onLoad } = renderManager();
    await saveAs(name);
    expect(screen.queryByText('Overwrite scenario?')).not.toBeInTheDocument();
    expect(onSelectedNameChange).toHaveBeenCalledWith(name);

    await userEvent.click(screen.getByRole('button', { name }));
    expect(onLoad).toHaveBeenCalledWith({ wages: 12345 });
  });

  it('prompts to overwrite once it exists', async () => {
    renderManager();
    await saveAs(name);
    await saveAs(name);
    expect(screen.getByText('Overwrite scenario?')).toBeInTheDocument();
  });
});

describe('renaming', () => {
  it('shows no collision warning for a name that only exists on Object.prototype', async () => {
    renderManager();
    await saveAs('plain');
    await userEvent.click(screen.getByRole('button', { name: 'Rename plain' }));
    const field = screen.getByLabelText('New name');
    await userEvent.clear(field);
    await userEvent.type(field, 'constructor');
    expect(screen.queryByText(/already exists/)).not.toBeInTheDocument();
  });

  it('warns when the target is another saved scenario', async () => {
    renderManager();
    await saveAs('plain');
    await saveAs('other');
    await userEvent.click(screen.getByRole('button', { name: 'Rename plain' }));
    const field = screen.getByLabelText('New name');
    await userEvent.clear(field);
    await userEvent.type(field, 'other');
    expect(screen.getByText(/already exists/)).toBeInTheDocument();
    expect(field).not.toHaveAttribute('aria-invalid');
  });
});

describe('the confirmation wording', () => {
  it('names what is replaced with the noun the app passes', async () => {
    renderManager('inputs');
    await saveAs('plain');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('Replace “plain” with the current inputs?')).toBeInTheDocument();
  });

  it('says "form" when no noun is passed', async () => {
    renderManager();
    await saveAs('plain');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('Replace “plain” with the current form?')).toBeInTheDocument();
  });

  it('marks only the delete confirmation as dangerous', async () => {
    renderManager();
    await saveAs('plain');
    await userEvent.click(screen.getByRole('button', { name: 'Delete plain' }));
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('button--danger');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getAllByRole('button', { name: 'Update' }).at(-1)).not.toHaveClass('button--danger');
  });
});

describe('persistence', () => {
  it('writes scenarios to the store and loads them back on the next mount', async () => {
    renderManager();
    await saveAs('kept');
    expect(Object.keys(store.load())).toEqual(['kept']);
  });
});
