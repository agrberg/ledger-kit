import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const callers = new URL('../kit/callers/', import.meta.url);
const workflows = new URL('../.github/workflows/', import.meta.url);
const REUSABLE_WORKFLOW_REFERENCE = /uses: agrberg\/ledger-kit\/\.github\/workflows\/(\S+)@/g;

const callerFiles = readdirSync(callers).filter((name) => name !== 'dependabot.yml');

test('every caller template points at a reusable workflow that exists in this repo', () => {
  for (const file of callerFiles) {
    const referenced = [...readFileSync(new URL(file, callers), 'utf8').matchAll(REUSABLE_WORKFLOW_REFERENCE)];
    expect(referenced.length, file).toBeGreaterThan(0);
    for (const [, workflow] of referenced) expect(existsSync(new URL(workflow, workflows)), workflow).toBe(true);
  }
});

test('every reusable workflow is declared callable and has a caller template', () => {
  const reusable = readdirSync(workflows).filter((name) => name.startsWith('app-'));
  const referenced = callerFiles.flatMap((file) =>
    [...readFileSync(new URL(file, callers), 'utf8').matchAll(REUSABLE_WORKFLOW_REFERENCE)].map((match) => match[1]),
  );
  for (const name of reusable) {
    expect(readFileSync(new URL(name, workflows), 'utf8'), name).toMatch(/^\s+workflow_call:/m);
    expect(referenced, name).toContain(name);
  }
});

test('a workflow that is not an app workflow is not required to be callable', () => {
  const own = readFileSync(new URL('ci.yml', workflows), 'utf8');
  expect(own).not.toMatch(/^\s+workflow_call:/m);
});
