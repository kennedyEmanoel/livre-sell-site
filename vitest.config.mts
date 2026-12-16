import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    globalSetup: './tests/global-setup.ts',
    setupFiles: './tests/setup.ts',
    // Os testes da rota compartilham o mesmo banco.
    fileParallelism: false,
  },
});
