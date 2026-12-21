import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = fileURLToPath(new URL('.', import.meta.url));

export const START_MARKER = '<!-- ledger-kit:start -->';
export const END_MARKER = '<!-- ledger-kit:end -->';

/** Files an app holds as exact copies of a kit file. */
export const COPIED_FILES = [
  { target: '.github/workflows/ci.yml', source: 'callers/ci.yml' },
  { target: '.github/workflows/deploy.yml', source: 'callers/deploy.yml' },
  { target: '.github/workflows/dependency-report.yml', source: 'callers/dependency-report.yml' },
  { target: '.github/dependabot.yml', source: 'callers/dependabot.yml' },
  { target: '.npmrc', source: 'files/npmrc' },
  { target: '.tool-versions', source: 'files/tool-versions' },
  { target: '.prettierrc', source: 'prettier.json' },
  { target: '.oxlintrc.json', source: 'oxlintrc.json' },
];

const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);

const managedBlock = () =>
  `${START_MARKER}\n\n${readFileSync(join(KIT, 'claude-block.md'), 'utf8').trimEnd()}\n\n${END_MARKER}\n`;

/** The text CLAUDE.md should have: the block replaced in place, or added at the end when the markers are missing. */
function withBlock(current) {
  const block = managedBlock();
  if (current === null) return `# CLAUDE.md\n\n${block}`;
  const start = current.indexOf(START_MARKER);
  const end = current.indexOf(END_MARKER);
  if (start === -1 || end < start) return `${current.trimEnd()}\n\n${block}`;
  return `${current.slice(0, start)}${block.trimEnd()}${current.slice(end + END_MARKER.length)}`;
}

/**
 * What each managed file should hold in the app at `root`, and whether it does.
 *
 * @param {string} root
 * @returns {{ target: string, state: 'ok' | 'missing' | 'drifted', expected: string }[]}
 */
export function plan(root) {
  const entries = COPIED_FILES.map(({ target, source }) => ({
    target,
    expected: readFileSync(join(KIT, source), 'utf8'),
  }));
  entries.push({ target: 'CLAUDE.md', expected: withBlock(read(join(root, 'CLAUDE.md'))) });
  return entries.map((entry) => {
    const current = read(join(root, entry.target));
    return { ...entry, state: current === null ? 'missing' : current === entry.expected ? 'ok' : 'drifted' };
  });
}

/** Lists drifted files and returns the exit code: 1 when any file differs from the kit, otherwise 0. */
export function check(root, log = console.log) {
  const off = plan(root).filter(({ state }) => state !== 'ok');
  for (const { target, state } of off) log(`${state}: ${target}`);
  if (off.length > 0) log('Run `npx ledger-kit sync` to fix.');
  return off.length > 0 ? 1 : 0;
}

/** Writes every managed file that differs, and returns the paths it wrote. */
export function sync(root) {
  const written = [];
  for (const { target, expected, state } of plan(root)) {
    if (state === 'ok') continue;
    const path = join(root, target);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, expected);
    written.push(target);
  }
  return written;
}
