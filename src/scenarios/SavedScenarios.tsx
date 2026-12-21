import { useState } from 'react';
import { Field } from '../components/Field.tsx';
import { normalizeName, scenarioNames, type Scenarios } from './scenarios.ts';

interface SavedScenariosProps<T> {
  scenarios: Scenarios<T>;
  selectedName: string | null;
  onSave: (name: string) => void;
  onLoad: (name: string) => void;
  onDelete: (name: string) => void;
  onRename: (oldName: string) => void;
  onUpdate: (name: string) => void;
}

/** A name field with a Save button, and the saved scenarios as rows with Update, Rename and Delete. */
export function SavedScenarios<T>({
  scenarios,
  selectedName,
  onSave,
  onLoad,
  onDelete,
  onRename,
  onUpdate,
}: SavedScenariosProps<T>) {
  const [name, setName] = useState('');
  const names = scenarioNames(scenarios);
  const canSave = normalizeName(name) !== null;

  const handleSave = () => {
    if (!canSave) return;
    onSave(name);
    setName('');
  };

  return (
    <div>
      <Field label="Scenarios">
        {(control) => (
          <div className="scenarios__save">
            <input
              {...control}
              type="text"
              placeholder="Name this scenario"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
            />
            <button type="button" className="button" disabled={!canSave} onClick={handleSave}>
              Save
            </button>
          </div>
        )}
      </Field>

      {names.length === 0 ? (
        <p className="scenarios__empty">No scenarios yet</p>
      ) : (
        <ul className="scenarios__list">
          {names.map((n) => (
            <li key={n} className="scenarios__item">
              <button
                type="button"
                onClick={() => onLoad(n)}
                className="button button--quiet scenarios__name"
                aria-current={n === selectedName}
              >
                {n}
              </button>
              <div className="scenarios__actions">
                <button type="button" className="button" onClick={() => onUpdate(n)}>
                  Update
                </button>
                <button type="button" className="button" aria-label={`Rename ${n}`} onClick={() => onRename(n)}>
                  Rename
                </button>
                <button type="button" className="button" aria-label={`Delete ${n}`} onClick={() => onDelete(n)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
