export const DEFAULT_POLICY = "default-src 'self'; img-src 'self' data:; base-uri 'self'; form-action 'self'";

/**
 * Adds a Content-Security-Policy meta tag to the built page. A meta tag in dev blocks the inline script that React
 * refresh needs, so only the build carries it.
 *
 * @param {string} [policy]
 * @returns {import('vite').Plugin}
 */
export function contentSecurityPolicy(policy = DEFAULT_POLICY) {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}
