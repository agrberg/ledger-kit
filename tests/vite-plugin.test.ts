import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, createServer, resolveConfig } from 'vite';
import { expect, test } from 'vitest';
import { ledgerTheme } from '../src/vite.js';

function project(): string {
  const root = mkdtempSync(join(tmpdir(), 'ledger-theme-'));
  writeFileSync(
    join(root, 'index.html'),
    '<!doctype html><html><head></head><body><script type="module" src="/main.js"></script></body></html>',
  );
  writeFileSync(join(root, 'main.js'), 'console.log("app");');
  return root;
}

const themeInit = readFileSync(new URL('../src/theme-init.js', import.meta.url), 'utf8');

test('a build under a base path emits theme-init.js and links it from the head, with no inline script', async () => {
  const root = project();
  const outDir = join(root, 'dist');
  await build({ root, base: '/app/', logLevel: 'silent', plugins: [ledgerTheme()], build: { outDir } });
  const html = readFileSync(join(outDir, 'index.html'), 'utf8');
  expect(html).toContain('<script src="/app/theme-init.js"></script>');
  expect(html.indexOf('theme-init.js')).toBeLessThan(html.indexOf('</head>'));
  expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
  expect(readFileSync(join(outDir, 'theme-init.js'), 'utf8')).toBe(themeInit);
});

test('the dev server serves theme-init.js under the base path', async () => {
  const root = project();
  mkdirSync(join(root, 'cache'));
  const server = await createServer({
    root,
    base: '/app/',
    logLevel: 'silent',
    cacheDir: join(root, 'cache'),
    plugins: [ledgerTheme()],
    server: { port: 0, host: '127.0.0.1' },
  });
  try {
    await server.listen();
    const address = server.httpServer?.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const response = await fetch(`http://127.0.0.1:${port}/app/theme-init.js`);
    expect(response.headers.get('content-type')).toContain('javascript');
    expect(await response.text()).toBe(themeInit);
  } finally {
    await server.close();
  }
});

test('React is deduped so a linked copy of the package cannot load a second one', async () => {
  const config = await resolveConfig({ root: project(), plugins: [ledgerTheme()], logLevel: 'silent' }, 'build');
  expect(config.resolve.dedupe).toEqual(expect.arrayContaining(['react', 'react-dom']));
});
