import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { expect, test } from 'vitest';
import { contentSecurityPolicy, DEFAULT_POLICY } from '../kit/csp.js';

function project(): string {
  const root = mkdtempSync(join(tmpdir(), 'ledger-kit-'));
  writeFileSync(
    join(root, 'index.html'),
    '<!doctype html><html><head></head><body><script type="module" src="/main.js"></script></body></html>',
  );
  writeFileSync(join(root, 'main.js'), 'console.log("app");');
  return root;
}

function policyIn(html: string): string | undefined {
  return html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1]?.replaceAll('&#39;', "'");
}

async function builtHtml(plugin = contentSecurityPolicy()): Promise<string> {
  const root = project();
  const outDir = join(root, 'dist');
  await build({ root, logLevel: 'silent', plugins: [plugin], build: { outDir } });
  return readFileSync(join(outDir, 'index.html'), 'utf8');
}

test('a build carries the default policy in a meta tag in the head', async () => {
  const html = await builtHtml();
  expect(policyIn(html)).toBe(DEFAULT_POLICY);
  expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('</head>'));
});

test('a policy passed in replaces the default', async () => {
  const html = await builtHtml(contentSecurityPolicy("default-src 'none'"));
  expect(policyIn(html)).toBe("default-src 'none'");
});

test('the plugin applies to the build only, so the dev server page has no meta tag', () => {
  expect(contentSecurityPolicy().apply).toBe('build');
});
