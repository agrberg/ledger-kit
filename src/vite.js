import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./theme-init.js', import.meta.url));
const FILE_NAME = 'theme-init.js';

/** The dev server serves a relative base from the root. */
const devBase = (base) => (base.startsWith('/') ? base : '/');

/**
 * Serves theme-init.js as an external script in <head>, so a saved theme applies before the first paint and the
 * page needs no inline script. It also dedupes React: a linked copy of this package has its own React, and two
 * copies break hooks.
 *
 * @returns {import('vite').Plugin}
 */
export function ledgerTheme() {
  let base = '/';
  return {
    name: 'ledger-theme',
    config: () => ({ resolve: { dedupe: ['react', 'react-dom'] } }),
    configResolved(config) {
      base = config.base;
    },
    configureServer(server) {
      // Added here, this middleware runs before Vite strips the base from the URL, so the route includes it.
      server.middlewares.use(`${devBase(base)}${FILE_NAME}`, (_request, response) => {
        response.setHeader('Content-Type', 'text/javascript');
        response.end(readFileSync(SCRIPT, 'utf8'));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: FILE_NAME, source: readFileSync(SCRIPT, 'utf8') });
    },
    transformIndexHtml: () => [{ tag: 'script', attrs: { src: `${base}${FILE_NAME}` }, injectTo: 'head-prepend' }],
  };
}
