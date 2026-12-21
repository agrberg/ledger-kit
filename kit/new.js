import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sync } from './sync.js';

const TEMPLATE = fileURLToPath(new URL('./template/', import.meta.url));
const { name: KIT_NAME, version: KIT_VERSION } = JSON.parse(
  readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8'),
);

const APP_NAME = /^[a-z][a-z0-9-]*$/;

/** npm drops a file named .gitignore from a published package, so the template stores these without the dot. */
const RENAMED = { gitignore: '.gitignore', prettierignore: '.prettierignore' };

export const titleFor = (name) =>
  name
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');

function* filesUnder(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) yield* filesUnder(path);
    else yield path;
  }
}

/**
 * Creates a new app in `directory` from the template, then writes the managed files with sync.
 *
 * @param {string} directory
 * @param {{ name: string, title?: string, kitSpec?: string }} options
 * @returns {string[]} the paths written, relative to `directory`
 */
export function scaffold(
  directory,
  { name, title = titleFor(name), kitSpec = `git+https://github.com/agrberg/${KIT_NAME}.git#v${KIT_VERSION}` },
) {
  if (!APP_NAME.test(name))
    throw new Error(`"${name}" is not a valid app name: use lowercase letters, digits, and hyphens.`);
  if (existsSync(directory) && readdirSync(directory).length > 0) throw new Error(`${directory} is not empty.`);

  const replacements = { __NAME__: name, __TITLE__: title, __KIT__: KIT_NAME, __KIT_SPEC__: kitSpec };
  const written = [];
  for (const source of filesUnder(TEMPLATE)) {
    const relativePath = relative(TEMPLATE, source);
    const target = join(directory, dirname(relativePath), RENAMED[relativePath] ?? relativePath.split('/').pop());
    const text = Object.entries(replacements).reduce(
      (out, [token, value]) => out.replaceAll(token, value),
      readFileSync(source, 'utf8'),
    );
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
    written.push(relative(directory, target));
  }
  return [...written, ...sync(directory)];
}
