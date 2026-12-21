import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { check, COPIED_FILES, END_MARKER, plan, START_MARKER, sync } from '../kit/sync.js';

const app = () => mkdtempSync(join(tmpdir(), 'ledger-kit-app-'));
const lines = (root: string) => {
  const out: string[] = [];
  const code = check(root, (line) => out.push(line));
  return { code, out };
};

test('sync writes every managed file into an empty app, and check then passes', () => {
  const root = app();
  expect(sync(root)).toHaveLength(COPIED_FILES.length + 1);
  expect(lines(root)).toEqual({ code: 0, out: [] });
});

test('check on an empty app lists every file as missing and exits 1', () => {
  const { code, out } = lines(app());
  expect(code).toBe(1);
  expect(out.filter((line) => line.startsWith('missing: '))).toHaveLength(COPIED_FILES.length + 1);
});

test('an edited copy is reported as drifted, only that file is rewritten, and the rest is left alone', () => {
  const root = app();
  sync(root);
  writeFileSync(join(root, '.prettierrc'), '{ "singleQuote": false }\n');
  expect(lines(root).out[0]).toBe('drifted: .prettierrc');
  expect(lines(root).out.filter((line) => line.startsWith('drifted'))).toHaveLength(1);
  expect(sync(root)).toEqual(['.prettierrc']);
  expect(lines(root).code).toBe(0);
});

test('sync keeps CLAUDE.md text outside the markers, and an edit there is not drift', () => {
  const root = app();
  writeFileSync(join(root, 'CLAUDE.md'), '# CLAUDE.md\n\nApp rule: keep it small.\n');
  sync(root);
  const synced = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  expect(synced).toContain('App rule: keep it small.');
  expect(synced).toContain(START_MARKER);

  writeFileSync(join(root, 'CLAUDE.md'), `${synced}\n## Another app rule\n\nMore.\n`);
  expect(lines(root).code).toBe(0);
});

test('an edit inside the markers is drift, and sync restores the block without touching the rest', () => {
  const root = app();
  sync(root);
  const synced = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  writeFileSync(join(root, 'CLAUDE.md'), `Top note.\n\n${synced.replace('Prettier sets', 'Prettier maybe sets')}`);
  expect(lines(root).out).toContain('drifted: CLAUDE.md');
  sync(root);
  const restored = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  expect(restored).toContain('Top note.');
  expect(restored).not.toContain('maybe');
  expect(restored.split(END_MARKER)).toHaveLength(2);
});

test('plan changes nothing on disk', () => {
  const root = app();
  plan(root);
  expect(lines(root).out.filter((line) => line.startsWith('missing'))).toHaveLength(COPIED_FILES.length + 1);
});

test('the command exits 1 on drift and 0 once synced', () => {
  const root = app();
  const bin = new URL('../bin/ledger-kit.js', import.meta.url).pathname;
  const run = (command: string) => {
    try {
      return { code: 0, out: execFileSync('node', [bin, command], { cwd: root, encoding: 'utf8' }) };
    } catch (error) {
      return { code: (error as { status: number }).status, out: '' };
    }
  };
  expect(run('check').code).toBe(1);
  expect(run('sync').out).toContain('wrote .npmrc');
  expect(run('check').code).toBe(0);
  expect(run('sync').out).toContain('Already in step');
  expect(run('nonsense').code).toBe(2);
});
