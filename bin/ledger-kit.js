#!/usr/bin/env node
import { resolve } from 'node:path';
import { scaffold } from '../kit/new.js';
import { check, sync } from '../kit/sync.js';

const [command] = process.argv.slice(2);
const root = process.cwd();

if (command === 'check') {
  process.exitCode = check(root);
} else if (command === 'sync') {
  const written = sync(root);
  console.log(
    written.length === 0 ? 'Already in step with ledger-kit.' : written.map((path) => `wrote ${path}`).join('\n'),
  );
} else if (command === 'new') {
  const [name, ...flags] = process.argv.slice(3);
  const option = (flag) => flags[flags.indexOf(flag) + 1];
  try {
    const written = scaffold(resolve(root, name ?? ''), {
      name: name ?? '',
      title: option('--title'),
      kitSpec: option('--kit-spec'),
    });
    console.log(`Created ${name} with ${written.length} files. Next: cd ${name} && npm install && npm run all`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
} else {
  console.error('Usage: ledger-kit <check|sync|new <name> [--title T] [--kit-spec S]>');
  process.exitCode = 2;
}
