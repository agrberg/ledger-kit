import { expect, test } from 'vitest';
import { vitestProjects } from '../kit/vitest.js';

test('logic tests run in node and component tests in jsdom with the setup file', () => {
  const [node, dom] = vitestProjects();
  expect(node.test).toMatchObject({ name: 'node', environment: 'node', include: ['src/**/*.test.ts'] });
  expect(dom.test).toMatchObject({ name: 'dom', environment: 'jsdom', include: ['src/**/*.test.tsx'] });
  expect(dom.test?.setupFiles).toEqual(['./src/test/setup.ts']);
});

test('a setup file passed in replaces the default and leaves the node project without one', () => {
  const [node, dom] = vitestProjects({ setupFile: './test/setup.ts' });
  expect(dom.test?.setupFiles).toEqual(['./test/setup.ts']);
  expect(node.test).not.toHaveProperty('setupFiles');
});
