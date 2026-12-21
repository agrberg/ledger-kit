import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { scaffold, titleFor } from '../kit/new.js';
import { check } from '../kit/sync.js';

const workspace = () => mkdtempSync(join(tmpdir(), 'ledger-kit-new-'));

test('a new app has the app files, the managed files, and no placeholder left over', () => {
  const directory = join(workspace(), 'tax-demo');
  const written = scaffold(directory, { name: 'tax-demo', kitSpec: 'file:kit.tgz' });
  for (const path of [
    'package.json',
    'src/App.tsx',
    'e2e/a11y.spec.ts',
    'visual/pages.spec.ts',
    'playwright.visual.config.ts',
    '.gitignore',
    '.prettierignore',
    '.npmrc',
    'CLAUDE.md',
  ]) {
    expect(written, path).toContain(path);
    expect(existsSync(join(directory, path)), path).toBe(true);
  }
  for (const path of written) expect(readFileSync(join(directory, path), 'utf8'), path).not.toMatch(/__[A-Z_]+__/);
  const manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  expect(manifest.name).toBe('tax-demo');
  expect(manifest.dependencies['ledger-theme']).toBe('file:kit.tgz');
  expect(readFileSync(join(directory, 'index.html'), 'utf8')).toContain('<title>Tax Demo</title>');
  expect(check(directory, () => {})).toBe(0);
});

test('every generated file passes Prettier', () => {
  const directory = join(workspace(), 'pretty-demo');
  scaffold(directory, { name: 'pretty-demo', kitSpec: 'file:kit.tgz' });
  expect(() =>
    execFileSync('npx', ['prettier', '--check', '--config', join(directory, '.prettierrc'), directory], {
      stdio: 'pipe',
    }),
  ).not.toThrow();
});

test('a name that is not lowercase words, or a folder that already has files, is refused', () => {
  const root = workspace();
  expect(() => scaffold(join(root, 'a'), { name: 'Bad_Name' })).toThrow(/not a valid app name/);
  expect(() => scaffold(join(root, 'b'), { name: '1app' })).toThrow(/not a valid app name/);
  mkdirSync(join(root, 'taken'));
  writeFileSync(join(root, 'taken', 'keep.txt'), 'mine');
  expect(() => scaffold(join(root, 'taken'), { name: 'taken' })).toThrow(/not empty/);
  expect(readFileSync(join(root, 'taken', 'keep.txt'), 'utf8')).toBe('mine');
});

test('a title is made from the hyphenated name', () => {
  expect(titleFor('adp-worksheet')).toBe('Adp Worksheet');
  expect(titleFor('bingo')).toBe('Bingo');
});
