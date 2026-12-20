export const START_MARKER: string;
export const END_MARKER: string;
export const COPIED_FILES: { target: string; source: string }[];
export function plan(root: string): { target: string; state: 'ok' | 'missing' | 'drifted'; expected: string }[];
export function check(root: string, log?: (line: string) => void): 0 | 1;
export function sync(root: string): string[];
