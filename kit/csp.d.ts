import type { Plugin } from 'vite';

export const DEFAULT_POLICY: string;
export function contentSecurityPolicy(policy?: string): Plugin;
