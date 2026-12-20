import type { TestProjectInlineConfiguration } from 'vitest/config';

export function vitestProjects(options?: { setupFile?: string }): TestProjectInlineConfiguration[];
