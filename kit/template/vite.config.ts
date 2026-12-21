/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { contentSecurityPolicy } from '__KIT__/kit/csp';
import { vitestProjects } from '__KIT__/kit/vitest';
import { ledgerTheme } from '__KIT__/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/__NAME__/',
  plugins: [react(), tailwindcss(), ledgerTheme(), contentSecurityPolicy()],
  test: { projects: vitestProjects() },
});
