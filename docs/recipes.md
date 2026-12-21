# Recipes

Three wirings that cross more than one export. Each compiles against the kit's types.

## Saved scenarios beside a form

An app that keeps its form as one object saves and reloads it with `ScenarioManager`. The parent owns `selectedName` because other actions, such as an import, also clear it.

```tsx
import { useState } from 'react';
import { ScenarioManager, localScenarioStore } from 'ledger-kit';

interface FormState {
  wages: string;
  rate: string;
}

// Module level, so the store is built once. The key carries the app name because apps on one origin share localStorage.
const scenarioStore = localScenarioStore<FormState>({
  key: 'my-app:saved:v1',
  decode: (stored) => {
    const value = stored as Partial<FormState> | null;
    return typeof value?.wages === 'string' && typeof value.rate === 'string' ? (value as FormState) : null;
  },
});

export function Scenarios({ form, setForm }: { form: FormState; setForm: (form: FormState) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <ScenarioManager
      current={form}
      store={scenarioStore}
      selectedName={selected}
      onSelectedNameChange={setSelected}
      onLoad={setForm}
    />
  );
}
```

`decode` returns `null` for an entry it does not recognize, which drops it. That keeps a saved scenario from an older shape of the form from reaching the page. Change the key's version (`v1` to `v2`) when the shape changes in a way `decode` cannot repair.

## A number box over text state

An app whose form state is strings, such as one that round-trips through the URL hash, converts at the box and leaves the rest alone.

```tsx
import { Field, NumberInput, parseNumberText } from 'ledger-kit';

export function RateField({ text, onText }: { text: string; onText: (text: string) => void }) {
  return (
    <Field label="Local tax rate" hint="Enter 0 if none applies.">
      {(control) => (
        <NumberInput
          {...control}
          value={parseNumberText(text, true)}
          onValue={(value) => onText(value === null ? '' : String(value))}
          decimals={2}
          allowBlank
          suffix="%"
        />
      )}
    </Field>
  );
}
```

The unit sits in `suffix`, so the label stays "Local tax rate". A `prefix="$"` works the same way for money.

## A confirmation dialog

`Modal` is a native `<dialog>`, so Escape closes it and focus stays inside. A backdrop click does not close it, so give the user a Cancel button.

```tsx
import { useState } from 'react';
import { Modal } from 'ledger-kit';

export function DeleteAll({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="button" onClick={() => setOpen(true)}>
        Delete all
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="delete-all-title"
        header={<h2 id="delete-all-title">Delete all saved scenarios?</h2>}
        footer={
          <>
            <button type="button" className="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                onConfirm();
                setOpen(false);
              }}
            >
              Delete
            </button>
          </>
        }
      >
        <p>This cannot be undone.</p>
      </Modal>
    </>
  );
}
```
