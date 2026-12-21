import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

globalThis.fetch = (() => Promise.reject(new Error('fetch is not mocked in this test'))) as typeof fetch;
