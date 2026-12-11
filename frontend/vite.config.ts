import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// One config for both the dev server (Vite) and the tests (Vitest).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // HOST=0.0.0.0 is set in Docker so the dev server is reachable from the host machine.
    host: process.env.HOST ?? 'localhost',
    // In Docker, look for changed files by checking them regularly (see docker-compose.yml).
    watch: { usePolling: process.env.VITE_USE_POLLING === 'true' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
