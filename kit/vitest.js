/**
 * The two test projects every app uses: pure logic in node, components in jsdom with a shared setup file.
 *
 * @param {{ setupFile?: string }} [options]
 */
export function vitestProjects({ setupFile = './src/test/setup.ts' } = {}) {
  return [
    { extends: true, test: { name: 'node', environment: 'node', include: ['src/**/*.test.ts'] } },
    {
      extends: true,
      test: { name: 'dom', environment: 'jsdom', include: ['src/**/*.test.tsx'], setupFiles: [setupFile] },
    },
  ];
}
