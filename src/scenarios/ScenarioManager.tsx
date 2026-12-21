import { useEffect, useState } from 'react';
import { Field } from '../components/Field.tsx';
import { Modal } from '../components/Modal.tsx';
import { SavedScenarios } from './SavedScenarios.tsx';
import {
  hasScenario,
  normalizeName,
  removeScenario,
  renameScenario,
  saveScenario,
  type Scenarios,
} from './scenarios.ts';
import type { ScenarioStore } from './store.ts';

/** A pending scenario action awaiting in-app confirmation (replaces window.confirm/prompt). */
type ScenarioDialog =
  | { kind: 'overwrite'; name: string }
  | { kind: 'update'; name: string }
  | { kind: 'delete'; name: string }
  | { kind: 'rename'; oldName: string };

// Keyed by kind so a new ScenarioDialog variant fails to compile until it's given a
// title and confirm label (the render is otherwise not exhaustiveness-checked).
const DIALOG_TITLE: Record<ScenarioDialog['kind'], string> = {
  overwrite: 'Overwrite scenario?',
  update: 'Update scenario?',
  delete: 'Delete scenario?',
  rename: 'Rename scenario',
};
const CONFIRM_LABEL: Record<ScenarioDialog['kind'], string> = {
  overwrite: 'Overwrite',
  update: 'Update',
  delete: 'Delete',
  rename: 'Rename',
};

interface ScenarioManagerProps<T> {
  /** The values to save when the user names or updates a scenario. */
  current: T;
  /** Where scenarios persist. Pass a module-level store: the manager loads it once on mount. */
  store: ScenarioStore<T>;
  /** The scenario whose values are currently loaded, highlighted in the list. Lives in
      the parent because other actions, such as importing, also clear it. */
  selectedName: string | null;
  onSelectedNameChange: (name: string | null) => void;
  /** Push a loaded scenario's values up to the app. */
  onLoad: (value: T) => void;
  /** What the confirmation dialogs call the saved values, as in "Replace it with the current form?". */
  noun?: string;
}

/**
 * Saved-scenario persistence and the full save / load / update / rename / delete flow, with the
 * confirmations in a Modal. The selected name is parent state, since loading a scenario and other
 * app actions both affect it.
 */
export function ScenarioManager<T extends object>({
  current,
  store,
  selectedName,
  onSelectedNameChange,
  onLoad,
  noun = 'form',
}: ScenarioManagerProps<T>) {
  const [scenarios, setScenarios] = useState<Scenarios<T>>(() => store.load());
  const [dialog, setDialog] = useState<ScenarioDialog | null>(null);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    store.save(scenarios);
  }, [store, scenarios]);

  const handleSave = (rawName: string) => {
    const name = normalizeName(rawName);
    if (!name) return;
    if (hasScenario(scenarios, name)) {
      setDialog({ kind: 'overwrite', name });
      return;
    }
    setScenarios((s) => saveScenario(s, name, current));
    onSelectedNameChange(name);
  };

  const handleLoad = (name: string) => {
    if (!hasScenario(scenarios, name)) return;
    onLoad({ ...scenarios[name] });
    onSelectedNameChange(name);
  };

  const handleUpdate = (name: string) => {
    if (!hasScenario(scenarios, name)) return;
    setDialog({ kind: 'update', name });
  };

  const handleRename = (oldName: string) => {
    setRenameValue(oldName);
    setDialog({ kind: 'rename', oldName });
  };

  const handleDelete = (name: string) => {
    if (!hasScenario(scenarios, name)) return;
    setDialog({ kind: 'delete', name });
  };

  // The typed rename, normalized; whether it's a submittable change; and whether it
  // would clobber another scenario. `renameValid` gates both the button's disabled
  // state and the Enter key so they can't diverge.
  const renameNormalized = normalizeName(renameValue);
  const renameValid = dialog?.kind === 'rename' && renameNormalized !== null && renameNormalized !== dialog.oldName;
  const renameCollision = renameValid && hasScenario(scenarios, renameNormalized);

  const closeDialog = () => setDialog(null);

  const confirmDialog = () => {
    if (!dialog) return;
    switch (dialog.kind) {
      case 'overwrite':
      case 'update':
        setScenarios((s) => saveScenario(s, dialog.name, current));
        onSelectedNameChange(dialog.name);
        break;
      case 'delete':
        setScenarios((s) => removeScenario(s, dialog.name));
        onSelectedNameChange(selectedName === dialog.name ? null : selectedName);
        break;
      case 'rename': {
        if (renameNormalized === null || renameNormalized === dialog.oldName) break;
        setScenarios((s) => renameScenario(s, dialog.oldName, renameNormalized));
        onSelectedNameChange(selectedName === dialog.oldName ? renameNormalized : selectedName);
        break;
      }
      default:
        // Compile-time exhaustiveness: a new ScenarioDialog variant makes this error.
        dialog satisfies never;
    }
    closeDialog();
  };

  return (
    <>
      <SavedScenarios
        scenarios={scenarios}
        selectedName={selectedName}
        onSave={handleSave}
        onLoad={handleLoad}
        onDelete={handleDelete}
        onRename={handleRename}
        onUpdate={handleUpdate}
      />

      <Modal open={dialog !== null} onClose={closeDialog} labelledBy="scenario-dialog-title">
        {dialog && (
          <>
            <h2 id="scenario-dialog-title" className="dialog__title">
              {DIALOG_TITLE[dialog.kind]}
            </h2>

            {dialog.kind === 'overwrite' && (
              <p className="scenarios__message">
                A scenario named “{dialog.name}” already exists. Replace it with the current {noun}?
              </p>
            )}
            {dialog.kind === 'update' && (
              <p className="scenarios__message">
                Replace “{dialog.name}” with the current {noun}?
              </p>
            )}
            {dialog.kind === 'delete' && (
              <p className="scenarios__message">Delete “{dialog.name}”? This can’t be undone.</p>
            )}
            {dialog.kind === 'rename' && (
              <Field
                label="New name"
                hint={
                  renameCollision && (
                    <span className="scenarios__warning">
                      A scenario named “{renameNormalized}” already exists. Renaming will overwrite it.
                    </span>
                  )
                }
              >
                {(control) => (
                  <input
                    {...control}
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && renameValid) confirmDialog();
                    }}
                  />
                )}
              </Field>
            )}

            <div className="dialog__actions">
              <button type="button" className="button" onClick={closeDialog}>
                Cancel
              </button>
              <button
                type="button"
                className={dialog.kind === 'delete' ? 'button button--danger' : 'button'}
                disabled={dialog.kind === 'rename' && !renameValid}
                onClick={confirmDialog}
              >
                {CONFIRM_LABEL[dialog.kind]}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
