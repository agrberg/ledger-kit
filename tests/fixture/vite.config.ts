import { defineConfig } from 'vite';
import { contentSecurityPolicy } from '../../kit/csp.js';

export default defineConfig({ plugins: [contentSecurityPolicy()] });
