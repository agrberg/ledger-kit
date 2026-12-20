#!/usr/bin/env node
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
} else {
  console.error('Usage: ledger-kit <check|sync>');
  process.exitCode = 2;
}
