export type Scenarios<T> = Record<string, T>;

export function normalizeName(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed === '' ? null : trimmed;
}

export function saveScenario<T extends object>(scenarios: Scenarios<T>, name: string, value: T): Scenarios<T> {
  return { ...scenarios, [name]: { ...value } };
}

export function removeScenario<T>(scenarios: Scenarios<T>, name: string): Scenarios<T> {
  const next = { ...scenarios };
  delete next[name];
  return next;
}

export function renameScenario<T extends object>(
  scenarios: Scenarios<T>,
  oldName: string,
  newName: string,
): Scenarios<T> {
  if (!hasScenario(scenarios, oldName)) return { ...scenarios };
  const { [oldName]: value, ...rest } = scenarios;
  return { ...rest, [newName]: { ...value } };
}

// Own-property check: a name like "constructor" must not match an inherited Object.prototype member.
export function hasScenario<T>(scenarios: Scenarios<T>, name: string): boolean {
  return Object.hasOwn(scenarios, name);
}

export function scenarioNames<T>(scenarios: Scenarios<T>): string[] {
  return Object.keys(scenarios).sort((a, b) => a.localeCompare(b));
}
