/// <reference types='vitest' />
/// <reference types='vite/client' />

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/camera-shop/',
  plugins: [react()],
  test: {
    globals: true,
    allowOnly: false,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.*', 'src/test/**', 'src/setupTests.ts'],
      reporter: ['text', 'html', 'lcov', 'json-summary', 'json'],
      thresholds: { lines: 50, statements: 50, functions: 50, branches: 80,
        'src/utils.ts': { branches: 80 },
        'src/store/order-slice.ts/order-slice.ts': { branches: 80 },
      },
    },
    setupFiles: ['./src/setupTests.ts'],
  },
});
