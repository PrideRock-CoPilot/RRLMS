// Breadcrumbs: repo root > vitest config
// Purpose: Configure the unit-test runtime for the frontend TypeScript and React modules.
// Public contract: Export the Vitest configuration used by `npm run test:unit`.

import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/unit/vitest.setup.ts'],
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
    css: false,
  },
});
